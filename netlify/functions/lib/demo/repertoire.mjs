/* ============================================================================
   LE RÉPERTOIRE DES LIEUX DE L'IGN

   Les lieux nommés de la commune (équipements, voies, zones) relevés dans
   les couches de la Géoplateforme, pour poser un projet sur sa vraie forme.
   ============================================================================ */

import { lieuxOuverts } from './donnees-ouvertes.mjs';
import { contientPoint, fusionnerGeometries, pointsDe } from './geometrie.mjs';
import { fetchWithTimeout, lireJson, UA } from './reseau.mjs';
import { unaccentLower } from './texte.mjs';

/* ─── Répertoire des lieux de la commune ───

   La localisation interrogeait un annuaire d'adresses projet par projet, et
   formulation par formulation, au rythme imposé d'une requête par seconde.
   Trois défauts mesurés à Noyal-Châtillon-sur-Seiche (10/11/2026) : 28 projets
   attestés sur 52 écartés faute d'emplacement, dont la ZAC de l'Ise et le
   réseau express vélo (« RD82 »), qu'aucun annuaire ne connaît sous ce nom ;
   la moitié de la durée d'une génération passée à attendre ce rythme ; et des
   positions fausses (le Hil 3 posé à un kilomètre de sa zone).

   On procède désormais dans l'autre sens. Les lieux NOMMÉS de la commune sont
   relevés une seule fois dans la BD TOPO de l'IGN (voies, équipements, zones
   d'activités, lieux-dits, giratoires et parkings, routes numérotées), puis
   l'IA rattache chaque projet à l'un d'eux en lisant sa source. Elle ne peut
   rien inventer : elle désigne un index de la liste, et le code pose la vraie
   géométrie de ce lieu, tracé pour une voie, contour pour un équipement.

   Le service WFS de la Géoplateforme répond sans clé. Le paramètre BBOX seul y
   est ignoré, d'où le filtre CQL. Mesuré sur Vienne (30 000 habitants) : tout
   le répertoire tient en moins de dix secondes et deux mégaoctets, couches
   interrogées en parallèle. */
/* Une couche lente un jour répond vite le lendemain (construction_lineaire :
   200 ms puis une coupure à 12 s, mesurées à Noyal le même après-midi) : elle
   est reprise, dans un délai commun à tout le relevé, qui tient dans une
   tranche.

   Les reprises attendent avant de repartir. Mesuré sur le banc du 14/12/2026,
   l'état de départ étant identique d'un tirage à l'autre : le répertoire de
   Behren-lès-Forbach est revenu avec 8, 93, 132 puis 137 lieux, celui de
   Crémieu avec 138 ou 193. La seconde demande partait aussitôt après la
   première, et échouait de la même façon. Les tirages au répertoire tronqué
   plaçaient le moins de projets (5 au lieu de 9 à Behren), ou les plaçaient à
   faux : sans le stade Saint-Blaise dans la liste, le réaménagement du stade
   allait sur la rue du Stade. */
const REPERTOIRE_TIMEOUT_MS = 9000;
const REPERTOIRE_ESSAIS = 4;
const REPERTOIRE_DELAI_MS = 18000;
const REPRISE_PAUSE_MS = 800;
const REPRISE_PAUSE_MAX_MS = 4000;

/* L'attente demandée par le service (en-tête Retry-After, en secondes), ou
   une attente qui double à chaque essai. Un léger hasard évite que les couches
   tombées ensemble repartent ensemble. */
function pauseAvantReprise(essai, reponse) {
  const demandee = Number(reponse?.headers?.get('retry-after')) * 1000;
  const base = demandee > 0 ? demandee : REPRISE_PAUSE_MS * 2 ** (essai - 1);
  return Math.min(base, REPRISE_PAUSE_MAX_MS) * (0.75 + Math.random() * 0.5);
}
const REPERTOIRE_MAX_BYTES = 12000000;
// Objets rendus au plus par une demande : une réponse pleine est peut-être tronquée
const REPERTOIRE_PLAFOND = 5000;

/* Les couches lues, et comment chacune nomme ses objets.
   `cle` identifie un objet de façon stable d'une tranche à l'autre : la
   géométrie ne voyage pas dans le brouillon, elle est relue au besoin. */
const COUCHES_REPERTOIRE = [
  /* Les voies se demandent par la boîte de la commune, comme les autres
     couches, puis se trient sur leur code INSEE. Le filtre attributaire
     (insee_commune) n'est pas indexé : 6 s à Vienne, mais 9 à 22 s pour les 324
     voies de Villefranche-sur-Saône le 15/12/2026, au-delà du délai d'une
     demande, et un tirage du banc est parti sans aucune rue (13 projets placés
     au lieu de 29). Par la boîte, la même couche répond en une à deux secondes.
     Il ne sert plus qu'en repli, quand la boîte d'une très grande ville
     déborde le plafond d'objets d'une réponse (Marseille). */
  {
    id: 'voie', typename: 'BDTOPO_V3:voie_nommee', champs: 'cleabs,nom_voie_ban,insee_commune,geometrie', repliParCode: true,
    nom: (p) => p.nom_voie_ban, nature: () => 'voie',
  },
  { id: 'zone', typename: 'BDTOPO_V3:zone_d_activite_ou_d_interet', nom: (p) => p.toponyme },
  { id: 'habitat', typename: 'BDTOPO_V3:zone_d_habitation', nom: (p) => p.toponyme },
  { id: 'lieudit', typename: 'BDTOPO_V3:lieu_dit_non_habite', nom: (p) => p.toponyme },
  { id: 'transport', typename: 'BDTOPO_V3:equipement_de_transport', nom: (p) => p.toponyme },
  { id: 'ouvrage', typename: 'BDTOPO_V3:construction_lineaire', nom: (p) => p.toponyme },
  { id: 'cimetiere', typename: 'BDTOPO_V3:cimetiere', nom: (p) => p.toponyme },
];
const natureDe = (p) => [p.nature, p.nature_detaillee].filter(Boolean).join(', ');

async function wfsRepertoire(typename, cql, echeance, propertyName = null) {
  const q = new URLSearchParams({
    SERVICE: 'WFS', VERSION: '2.0.0', REQUEST: 'GetFeature', TYPENAMES: typename,
    OUTPUTFORMAT: 'application/json', COUNT: String(REPERTOIRE_PLAFOND), CQL_FILTER: cql,
  });
  if (propertyName) q.set('PROPERTYNAME', propertyName);
  for (let essai = 1; ; essai++) {
    let reponse = null;
    try {
      const delai = Math.min(REPERTOIRE_TIMEOUT_MS, echeance - Date.now());
      reponse = await fetchWithTimeout(`${GEOPF_WFS}?${q}`, { headers: UA }, delai);
      if (!reponse.ok) throw new Error(`${typename} http=${reponse.status}`);
      return (await lireJson(reponse, delai, REPERTOIRE_MAX_BYTES)).features || [];
    } catch (e) {
      const pause = pauseAvantReprise(essai, reponse);
      // Une reprise qui n'aurait plus le temps d'aboutir ne part pas
      if (essai >= REPERTOIRE_ESSAIS || Date.now() + pause + 1000 > echeance) throw e;
      await new Promise((ok) => setTimeout(ok, pause));
    }
  }
}

/* Un objet appartient à la commune quand l'IGN l'y rattache, ou quand l'un de
   ses sommets tombe dans son contour : un stade à cheval sur la limite
   communale y a sa place, un équipement de la commune voisine compris dans la
   boîte de recherche n'y a pas la sienne. */
function dansLaCommune(f, code, contour) {
  const insee = String(f.properties?.insee_commune || '');
  if (insee) return insee.includes(code);
  return pointsDe(f.geometry).some((pt) => contientPoint(contour, pt));
}

/* Relève le répertoire. Rend { lieux, geometries } : `lieux` est la liste
   compacte qui voyage dans le brouillon et part à l'IA, `geometries` reste en
   mémoire (clé → géométrie). Une couche qui ne répond pas est simplement
   absente : le reste du répertoire sert quand même. */
async function releverLeRepertoire(code) {
  const echeance = Date.now() + REPERTOIRE_DELAI_MS;
  const communes = await wfsRepertoire('BDTOPO_V3:commune', `code_insee='${code}'`, echeance);
  const contour = communes[0]?.geometry;
  if (!contour) throw new Error('contour de la commune introuvable');
  const pts = pointsDe(contour);
  const boite = {
    minLng: Math.min(...pts.map((p) => p[0])), maxLng: Math.max(...pts.map((p) => p[0])),
    minLat: Math.min(...pts.map((p) => p[1])), maxLat: Math.max(...pts.map((p) => p[1])),
  };
  const bboxCql = (champ = 'geometrie') => `BBOX(${champ},${boite.minLat},${boite.minLng},${boite.maxLat},${boite.maxLng})`;

  const objets = []; // { c, cle, nom, nature, geometry }
  const echecs = [];
  const parCouche = COUCHES_REPERTOIRE.map(async (couche) => {
    try {
      let feats = await wfsRepertoire(couche.typename, bboxCql(), echeance, couche.champs);
      if (couche.repliParCode && feats.length >= REPERTOIRE_PLAFOND) {
        feats = await wfsRepertoire(couche.typename, `insee_commune='${code}'`, echeance, couche.champs);
      }
      const retenus = feats.filter((f) => dansLaCommune(f, code, contour));
      for (const f of retenus) {
        if (!f.geometry) continue;
        objets.push({
          c: couche.id, cle: f.properties.cleabs, nom: String(couche.nom(f.properties) || '').trim(),
          nature: couche.nature ? couche.nature(f.properties) : natureDe(f.properties), geometry: f.geometry,
        });
      }
    } catch (e) { echecs.push(`${couche.id} (${e?.message})`); }
  });
  /* Les routes numérotées (« RD82 ») et les itinéraires cyclables nommés ne
     sont pas des voies au sens de l'adresse : ils n'existent que comme suite de
     tronçons. Le filtre attributaire sur la commune n'est pas indexé (54 s
     mesurées à Noyal), la boîte l'est (moins d'une seconde) : on filtre donc la
     commune après coup, sur le côté gauche ou droit du tronçon. */
  const routes = (async () => {
    try {
      const champs = ['cpx_numero', 'cpx_toponyme_route_nommee', 'cpx_toponyme_itineraire_cyclable', 'cpx_toponyme_voie_verte'];
      const feats = await wfsRepertoire('BDTOPO_V3:troncon_de_route',
        `${bboxCql()} AND (${champs.map((c) => `${c} IS NOT NULL`).join(' OR ')})`, echeance,
        [...champs, 'insee_commune_gauche', 'insee_commune_droite', 'geometrie'].join(','));
      const groupes = new Map();
      for (const f of feats) {
        const p = f.properties || {};
        if (p.insee_commune_gauche !== code && p.insee_commune_droite !== code) continue;
        const noms = [
          p.cpx_numero && [p.cpx_numero, 'route numérotée'],
          p.cpx_toponyme_route_nommee && [p.cpx_toponyme_route_nommee, 'route nommée'],
          p.cpx_toponyme_itineraire_cyclable && [p.cpx_toponyme_itineraire_cyclable, 'itinéraire cyclable'],
          p.cpx_toponyme_voie_verte && [p.cpx_toponyme_voie_verte, 'voie verte'],
        ].filter(Boolean);
        for (const [nom, nature] of noms) {
          const k = `${nature}|${nom}`;
          if (!groupes.has(k)) groupes.set(k, { nom, nature, geoms: [] });
          groupes.get(k).geoms.push(f.geometry);
        }
      }
      for (const [k, g] of groupes) objets.push({ c: 'route', cle: k, nom: g.nom, nature: g.nature, geometry: fusionnerGeometries(g.geoms) });
    } catch (e) { echecs.push(`route (${e?.message})`); }
  })();
  await Promise.all([...parCouche, routes]);
  if (echecs.length) console.warn(`[demo-generate] répertoire ${code} : couche(s) indisponible(s) ${echecs.join(', ')}`);

  /* Un objet SANS NOM ne peut être désigné que s'il est le seul de son espèce
     dans la commune : « le monument aux morts », « le pumptrack ». Deux églises
     sans nom ne se distinguent pas, elles restent hors du répertoire. Un objet
     nommé en plusieurs morceaux (un lieu-dit coupé par une route) forme un
     seul lieu. */
  const especes = new Map();
  for (const o of objets) if (!o.nom) especes.set(`${o.c}|${o.nature}`, (especes.get(`${o.c}|${o.nature}`) || 0) + 1);
  const parNom = new Map();
  /* Le lieu qui porte le nom de la commune est son bourg entier. Le désigner
     revient à colorier toute l'agglomération pour un chantier ponctuel, ce que
     la phase s'interdit (voir l'étage des quartiers IRIS, retiré pour cela) :
     à Noyal, un ensemble de logements sans adresse y était rattaché. */
  const nomCommune = unaccentLower(communes[0].properties?.nom_officiel || '');
  for (const o of objets) {
    if (!o.nom && (!o.nature || especes.get(`${o.c}|${o.nature}`) !== 1)) continue;
    if (o.nom && unaccentLower(o.nom) === nomCommune) continue;
    const k = `${o.c}|${o.nom ? unaccentLower(o.nom) : o.nature}`;
    if (!parNom.has(k)) parNom.set(k, { c: o.c, nom: o.nom, nature: o.nature, cles: [], geoms: [] });
    const l = parNom.get(k);
    l.cles.push(o.cle); l.geoms.push(o.geometry);
  }
  const lieux = []; const geometries = new Map();
  const ordre = [...parNom.values()].sort((a, b) => a.c.localeCompare(b.c) || (a.nom || a.nature).localeCompare(b.nom || b.nature, 'fr'));
  for (const l of ordre) {
    const cle = `${l.c}:${l.cles.sort().join('+')}`;
    lieux.push({ n: l.nom || `${l.nature} (sans nom, le seul de la commune)`, t: l.nom ? l.nature : '', c: l.c, k: cle });
    geometries.set(cle, fusionnerGeometries(l.geoms));
  }
  return { lieux, geometries, couchesEnEchec: echecs.length };
}

/* Le répertoire reste en mémoire le temps du processus. En production, chaque
   tranche peut tourner dans une invocation neuve : il est alors relevé de
   nouveau, et les lieux y sont retrouvés par leur clé, pas par leur rang. */
const _repertoires = new Map();
async function repertoireIgnDe(code) {
  if (!_repertoires.has(code)) {
    const r = await releverLeRepertoire(code);
    _repertoires.set(code, r);
  }
  return _repertoires.get(code);
}

/* Le répertoire complet : les lieux de l'IGN, puis les opérations nommées de
   l'open data quand la recette en désigne (voir recetteOuverte). Une source
   muette n'empêche pas l'autre de servir : sans la BD TOPO, les opérations de
   l'open data situent encore ce qu'elles nomment. */
const _repertoiresComplets = new Map();
export async function repertoireDe(code, recette = null) {
  if (!recette?.length) return repertoireIgnDe(code);
  const cle = `${code}|${recette.map((r) => `${r.url}|${r.champ}`).join('|')}`;
  if (!_repertoiresComplets.has(cle)) {
    const [ign, ouverts] = await Promise.all([
      repertoireIgnDe(code).catch((e) => ({ erreur: e })),
      lieuxOuverts(code, recette).catch((e) => {
        console.warn(`[demo-generate] open data à relire indisponible pour ${code} :: ${e?.message}`);
        return { lieux: [], geometries: new Map() };
      }),
    ]);
    if (ign.erreur && !ouverts.lieux.length) throw ign.erreur;
    const base = ign.erreur ? { lieux: [], geometries: new Map(), couchesEnEchec: COUCHES_REPERTOIRE.length } : ign;
    _repertoiresComplets.set(cle, {
      ...base,
      lieux: [...base.lieux, ...ouverts.lieux],
      geometries: new Map([...base.geometries, ...ouverts.geometries]),
      lieuxOuverts: ouverts.lieux.length,
    });
  }
  return _repertoiresComplets.get(cle);
}
export const GEOPF_WFS = 'https://data.geopf.fr/wfs/ows';
