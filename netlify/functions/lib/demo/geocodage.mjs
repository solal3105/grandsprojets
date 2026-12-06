/* ============================================================================
   LA POSITION D'UN PROJET PAR SON ADRESSE

   Les formulations à chercher pour un projet (adresses, noms de voies et
   d'équipements), puis la Base Adresse Nationale et Nominatim.
   ============================================================================ */

import { extentAcceptable, geometryInBbox } from './geometrie.mjs';
import { fetchWithTimeout, lireJson, UA } from './reseau.mjs';
import { motsSignificatifs, unaccentLower } from './texte.mjs';

export function nomCoherent(requete, nomTrouve, communeNom = '') {
  const cherches = motsSignificatifs(requete, communeNom);
  if (!cherches.size) return true;
  const trouves = motsSignificatifs(nomTrouve, communeNom);
  for (const mot of cherches) if (trouves.has(mot)) return true;
  return false;
}

// BAN (adresses officielles), scopé sur la commune : rapide, sans quota.
// Seuil de score élevé (0.6) : BAN renvoie sinon une rue au nom VOISIN (ex
// "Docteur Boyer" pour "Docteur Rollet") - un placement faussement précis à la
// mauvaise adresse est pire qu'un repli honnête. On exige une vraie correspondance.
export async function banGeocode(q, commune, bbox) {
  try {
    const u = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&citycode=${commune.code}&limit=1`;
    const r = await fetchWithTimeout(u);
    if (r.ok) {
      const f = (await lireJson(r)).features?.[0];
      /* type='municipality' est la commune ELLE-MEME : la BAN rend ce resultat
         des que la requete ne correspond a aucune adresse (« Différents
         bâtiments de la ville de », « Tassin et Lyon »). On obtenait alors le
         centre communal, presente comme une « adresse précise » : exactement la
         position fabriquee que tout le reste du systeme s'interdit. */
      const type = f?.properties?.type;
      if (f && type !== 'municipality' && f.properties?.score >= 0.6 && geometryInBbox(f.geometry, bbox)
        && nomCoherent(q, f.properties.label || '', commune.nom)) {
        return { geometry: f.geometry, method: 'adresse' };
      }
    }
  } catch { /* BAN indisponible */ }
  return null;
}

// « 42 boulevard Soult », « 3 bis rue Voltaire » : un numéro en tête de voie
export const AVEC_NUMERO_RE = /^\s*\d{1,4}\s*(?:bis|ter)?[\s,]/i;

/* La COMMUNE d'un résultat Nominatim, lue dans son détail d'adresse.

   `municipality` en est exclu, et c'est tout l'objet de cette fonction : sur
   les données françaises, ce champ porte l'ARRONDISSEMENT, pas la commune.
   Mesures réelles :
     Complexe Sportif Claude Fichot -> town « Conflans-Sainte-Honorine »,
                                       municipality « Saint-Germain-en-Laye »
     Chemin de Dessus-Perdtemps     -> village « Échenevex »,
                                       municipality « Gex »
   Lire `municipality` en premier rejetait donc TOUS les résultats de Conflans,
   et acceptait un chemin d'une commune voisine pour Gex. Les deux erreurs sont
   corrigées par le même choix : la commune est dans city, town, village ou
   hamlet, jamais ailleurs. */
export function communeDuResultat(hit) {
  const a = hit?.address || {};
  return a.city || a.town || a.village || a.hamlet || '';
}

/* Nominatim, dernier recours BORNÉ (voir l'étage 4 de coreGeo).
   best-of-6 : on garde l'ordre de pertinence de Nominatim mais on descend
   jusqu'au 1er résultat réellement DANS la commune et son emprise (un homonyme
   mieux classé ailleurs ne fait plus rater le bon résultat). */
/* La politique d'usage de Nominatim est stricte : une requete par seconde au
   plus. Or un refus 429 revient en ~50 ms, la ou une reponse pleine prend une
   bonne seconde : une boucle non cadencee ACCELERE des qu'elle est limitee et
   entretient elle-meme le blocage (spirale observee : 214 refus d'affilee).
   Le cadencement vaut donc pour toutes les requetes, pas que les reprises. */
let nominatimProchainDepart = 0;
async function nominatimRespire() {
  const attente = nominatimProchainDepart - Date.now();
  nominatimProchainDepart = Math.max(Date.now(), nominatimProchainDepart) + 1100;
  if (attente > 0) await new Promise((r) => setTimeout(r, attente));
}


export async function nominatimLookup(q, commune, bbox) {
  try {
    const u = new URL('https://nominatim.openstreetmap.org/search');
    u.searchParams.set('q', `${q}, ${commune.nom}`);
    u.searchParams.set('format', 'jsonv2');
    u.searchParams.set('polygon_geojson', '1');
    u.searchParams.set('countrycodes', 'fr');
    u.searchParams.set('limit', '6');
    // Le detail d'adresse permet de comparer la COMMUNE du resultat, et non
    // de chercher son nom quelque part dans le libelle complet (voir plus bas)
    u.searchParams.set('addressdetails', '1');
    /* Nominatim limite a ~1 requete/s par IP, et plusieurs generations peuvent
       sortir par la meme IP (poste local, IPs partagees Netlify). Un refus 429
       ne dit rien du lieu cherche : on patiente puis on retente, sinon des
       projets parfaitement localisables partent en « non localisable ». */
    let r;
    for (let essai = 0; ; essai++) {
      await nominatimRespire();
      r = await fetchWithTimeout(u.toString(), { headers: UA }, 7000);
      if (r.status !== 429 || essai >= 2) break;
      await new Promise((res) => setTimeout(res, 1500 * (essai + 1)));
    }
    if (!r.ok) console.warn(`[demo-generate] nominatim http=${r.status} pour "${q}"`);
    if (r.ok) {
      const commLc = commune.nom.toLowerCase().slice(0, 8);
      for (const hit of await lireJson(r)) {
        const g = hit.geojson;
        if (!g || !geometryInBbox(g, bbox)) continue;
        /* La commune du resultat, lue dans le DETAIL d'adresse. Chercher le nom
           de la commune dans le libelle entier se fait piegeer par les echelons
           administratifs superieurs : « Chemin de Dessus Perdtemps, Echenevex,
           Gex, Ain » contient « Gex » parce que Gex est l'ARRONDISSEMENT, et
           l'ecole Perdtemps se retrouvait a 3,5 km, dans la commune voisine.
           Repli sur l'ancien test quand le detail ne porte aucune commune, ce
           qui arrive sur certaines emprises. */
        const communeTrouvee = communeDuResultat(hit);
        const memeCommune = communeTrouvee
          ? unaccentLower(communeTrouvee) === unaccentLower(commune.nom)
          : (hit.display_name || '').toLowerCase().includes(commLc);
        if (!memeCommune) continue;
        /* Le resultat doit porter un mot du lieu cherche. Sans ce test,
           « Hotel de Ville » rendait l'arret de bus « Centre Ville - Jean
           Jaures ». On compare au NOM de l'objet et a son adresse, pas au
           display_name entier : celui-ci finit par le nom de la commune, du
           departement et du pays, ce qui ferait passer n'importe quoi. */
        if (!nomCoherent(q, `${hit.name || ''} ${(hit.display_name || '').split(',').slice(0, 3).join(' ')}`, commune.nom)) continue;
        /* Une requête qui porte un NUMÉRO désigne un bâtiment, et Nominatim,
           qui ignore souvent ce numéro, rend la rue entière. Accepté ici, ce
           tracé passait avant la BAN, qui elle connaît le numéro : la maison
           de santé du 42 boulevard Soult, à Mazamet, était dessinée comme le
           boulevard sur toute sa longueur. On laisse donc la voie à la BAN. */
        if (AVEC_NUMERO_RE.test(q) && hit.category === 'highway') continue;
        // Le contour de la commune coche toutes les cases precedentes : c'est
        // sa TAILLE qui le trahit, pas son nom ni sa position.
        if (!extentAcceptable(g, bbox)) continue;
        if (['Polygon', 'MultiPolygon', 'LineString', 'MultiLineString'].includes(g.type)) {
          return { geometry: g, method: g.type.includes('Line') ? 'trace' : 'emprise' };
        }
        if (g.type === 'Point') return { geometry: g, method: 'adresse' };
      }
    }
  } catch (e) {
    console.warn(`[demo-generate] nominatim échec "${q}" :: ${e?.message}${e?.cause?.code ? '/' + e.cause.code : ''}`);
  }
  return null;
}

/* Requêtes de localisation d'un projet, de la plus fiable à la plus faible :
   adresse postale relevée dans la source, requête optimisée par l'IA, lieu,
   lieux nommés lus littéralement dans le texte, et le titre en DERNIER.

   Elles ne servent plus qu'au dernier étage, la BAN, pour les projets que le
   répertoire des lieux n'a pas portés. Le titre reste en dernier : c'est la
   formulation la plus faible de toutes, un titre d'opération décrit ce qu'on
   fait, pas où. « Construction des pistes de padel », soumis tel quel à un
   annuaire, ne pouvait rendre qu'un résultat au hasard (la punaise fausse de
   Conflans). */
export function locationQueries(project, communeNom = '') {
  const fromTitle = String(project.title || '')
    .replace(/^(r[eé]am[eé]nagement|am[eé]nagement|construction|r[eé]novation|r[eé]habilitation|extension|d[eé]molition|reconstruction|cr[eé]ation|installation|requalification|v[eé]g[eé]talisation|ouverture|restructuration|renouvellement|modification|transfert|r[eé]fection)\s+(de\s+la|de\s+l['’]|du|des|de|d['’]|d'|un|une)?\s*/i, '')
    .trim();
  const seen = new Set();
  const out = [];
  /* Chaque champ de l'IA est suivi de sa forme sans mot generique.

     Les lieux LUS DANS LE TEXTE ne servent que si l'IA n'a designe aucun lieu.
     Un nom de rue ou d'equipement present sur la page est trop souvent une
     mention incidente, sans rapport avec le projet : mesure sur Conflans, le
     gymnase Pierre Ruquet, simplement cite dans un avis, servait d'emplacement
     a la requalification du secteur Paul-Brard ; mesure sur Gex, la place
     Gambetta, citee pour un autre chantier de la meme page, servait
     d'emplacement au boulodrome Perdtemps.

     Quand l'IA a nomme un lieu, sa designation fait foi : si ce lieu est
     introuvable dans les annuaires, le projet part sans emplacement, ce qui est
     le resultat honnete. On ne se rabat pas sur un lieu voisin. C'est a la
     LECTURE de la page de nommer un lieu geocodable, ce que sa consigne lui
     demande explicitement. */
  const texte = project.source_excerpt;
  const horsGuichet = (x) => (adresseDeGuichet(x, texte) ? '' : x);
  const address = horsGuichet(project.address);
  const geoQuery = horsGuichet(project.geo_query);
  const place = horsGuichet(project.place);
  const aUnLieuNomme = [address, geoQuery, place]
    .some((x) => motsSignificatifs(String(x || ''), communeNom).size > 0);
  const candidats = [
    address,
    geoQuery, sansPrefixeGenerique(geoQuery),
    place, sansPrefixeGenerique(place),
    ...(aUnLieuNomme ? [] : odonymesDe(texte).filter((o) => !adresseDeGuichet(o, texte))),
    fromTitle, sansPrefixeGenerique(fromTitle),
  ];
  for (const q of candidats) {
    const t = String(q || '').trim();
    if (t.length < 3 || seen.has(t.toLowerCase())) continue;
    /* Une formulation sans AUCUN mot distinctif n'est pas un lieu, et un
       annuaire interroge la-dessus repond toujours quelque chose : ce quelque
       chose est du hasard. Mesure sur Gex : le nettoyage de l'adresse d'un avis
       de marche transformait « Ville de Gex » en « Ville de », qui partait en
       requete de rang 0 et posait le camping Les Genets sur l'ecole de musique.
       Le meme test protege de « travaux », « batiment communal », « la ville ». */
    if (!motsSignificatifs(t, communeNom).size) continue;
    seen.add(t.toLowerCase());
    out.push(t);
  }
  return out;
}

/* L'adresse d'un GUICHET n'est pas celle d'un projet.

   Une page d'enquêtes publiques dit où consulter le dossier, pas où se fait le
   projet. Mesuré sur Mazamet : « aux services techniques, 63 rue des Cordes »
   a servi d'emplacement à la centrale hydroélectrique de Gaillardou, à six
   kilomètres de là dans la montagne, et la rue des Cordes à l'aire de
   valorisation du patrimoine, qui couvre tout le centre ancien. Le premier
   rendez-vous de démonstration se tenait justement avec le responsable de ce
   centre technique.

   Le test est étroit pour ne pas écarter un vrai lieu de chantier : l'adresse
   doit suivre IMMÉDIATEMENT le nom du guichet (« en mairie, place Gambetta »,
   « sise 1 place Georges Tournier »). « La mairie engage des travaux rue
   Voltaire » reste un emplacement. Une adresse citée au moins une fois hors de
   ce contexte est conservée. */
const GUICHET_AVANT_RE = /(?:services? techniques?|services? municipaux|service de l'urbanisme|centre technique municipal|en mairie|a la mairie|hotel de ville|sise?|situee?s?|siege|permanences?|registres?|accueil)\W{0,4}(?:(?:au|a la|a l'|du|de la|le|la)\s+)?(?:\d{1,4}\s*(?:bis|ter)?\s+)?$/;

export function adresseDeGuichet(lieu, texte) {
  const cible = unaccentLower(lieu).replace(/\s+/g, ' ').trim();
  if (cible.length < 6) return false;
  const t = unaccentLower(texte).replace(/\s+/g, ' ');
  let vu = false;
  for (let at = t.indexOf(cible); at >= 0; at = t.indexOf(cible, at + 1)) {
    if (!GUICHET_AVANT_RE.test(t.slice(Math.max(0, at - 60), at))) return false;
    vu = true;
  }
  return vu;
}

/* Lieux nommes lus directement dans le texte des sources. On n'essayait que
   les quatre champs produits par l'IA ; or les descriptions officielles citent
   souvent le lieu en toutes lettres (« avenue Charles de Gaulle », « montée
   de Verdun »), que la BAN geocode parfaitement, sans quota.

   Les EQUIPEMENTS comptent autant que les voies. Le motif ne connaissait que
   les types de voie, et ratait donc « au stade Claude-Fichot, derriere les
   courts de tennis couverts » : la phrase exacte que la mairie de Conflans
   publiait pour ses pistes de padel, et qui aurait suffi a les placer. Un
   equipement nomme est meme un meilleur candidat qu'une rue : il designe un
   objet unique, la ou une rue peut faire un kilometre. */
// La casse est insensible sur le TYPE de lieu seulement. Avec le drapeau `i`
// global, la classe [A-Z] du nom acceptait aussi les minuscules : la regex
// avalait la suite de la phrase (« chemin de la Raude est concerné ») et
// attrapait « place importante pour la commune ».
const VOIE_TYPES = '[Rr]ue|[Aa]venue|[Bb]oulevard|[Pp]lace|[Cc]hemin|[Rr]oute|[Ii]mpasse|[Aa]ll[ée]e|[Qq]uai|[Cc]ours|[Mm]ont[ée]e|[Ee]splanade|[Ss]quare|[Pp]assage';
const EQUIPEMENT_TYPES = '[Ss]tade|[Gg]ymnase|[Cc]omplexe sportif|[Pp]iscine|[Cc]entre nautique|[Cc]entre aquatique'
  + '|[Gg]roupe scolaire|[EÉeé]cole [éeE]l[ée]mentaire|[EÉeé]cole maternelle|[EÉeé]cole|[Cc]oll[èe]ge|[Ll]yc[ée]e|[Cc]r[èe]che'
  + '|[Mm][ée]diath[èe]que|[Bb]iblioth[èe]que|[Cc]onservatoire|[Tt]h[ée][âa]tre'
  + '|[Ss]alle des f[êe]tes|[Ss]alle polyvalente|[Ss]alle|[Hh]alle|[Mm]arch[ée] couvert'
  + '|[Pp]arc|[Jj]ardin|[Cc]imeti[èe]re|[Rr][ée]sidence|[Hh][ôo]tel de ville';
/* Types de ZONE. Ils ne servent PAS a reperer un lieu dans le texte, seulement
   a retirer le mot generique d'une requete : « Quartier Paul-Brard » et
   « Secteur Paul-Brard » rendent ZERO resultat chez Nominatim, « Paul-Brard »
   rend « Cite Paul Brard » au premier rang. */
const ZONE_TYPES = '[Qq]uartier|[Ss]ecteur|[Cc]it[ée]|[EÉeé]coquartier|[ÎIîi]lot|[Dd]omaine|ZAC|[Zz]one d\'activit[ée]s?';
const ARTICLE_RE = "(?:de\\s+la\\s+|de\\s+l['’]|du\\s+|des\\s+|de\\s+|d['’]|la\\s+|le\\s+|les\\s+)?";
const ODONYME_RE = new RegExp(
  `\\b(?:${VOIE_TYPES}|${EQUIPEMENT_TYPES})\\s+${ARTICLE_RE}`
  + `[A-ZÉÈÀÂÎÔÛ][\\wÀ-ÿ'’-]*(?:\\s+(?:de\\s+|du\\s+|des\\s+|d['’]|la\\s+|le\\s+)?[A-ZÉÈÀÂÎÔÛ][\\wÀ-ÿ'’-]*){0,2}`,
  'g'
);
/* Le prefixe generique d'un EQUIPEMENT, a retirer pour obtenir le nom propre
   seul. La commune et OpenStreetMap ne s'accordent pas sur ce mot : Conflans
   ecrit « stade Claude-Fichot », OSM enregistre « Complexe Sportif Claude
   Fichot ». Interroge avec le prefixe, l'annuaire ne rend RIEN ; avec le nom
   propre seul, il rend l'equipement au premier rang, avec ou sans trait
   d'union. Verifie aussi sur « theatre Simone Signoret ».
   Les VOIES n'y passent pas : « de Verdun » seul est inexploitable, la ou
   « montee de Verdun » designe une voie precise. */
const PREFIXE_GENERIQUE_RE = new RegExp(`^(?:${EQUIPEMENT_TYPES}|${ZONE_TYPES})\\s+${ARTICLE_RE}`);

/* Une requete debarrassee de son mot generique, ou chaine vide s'il n'y en a
   pas. S'applique aussi aux champs produits par l'IA : c'est elle qui ecrit
   « Quartier Paul-Brard », et cette forme ne trouve rien. Jamais sur une VOIE :
   « Maurice-Berteaux » seul serait plus ambigu que « rue Maurice-Berteaux ». */
export function sansPrefixeGenerique(q) {
  const t = String(q || '').trim();
  const nu = t.replace(PREFIXE_GENERIQUE_RE, '').trim();
  return nu && nu !== t ? nu : '';
}
const ODONYMES_MAX = 4;

export function odonymesDe(texte) {
  const out = [];
  const pousser = (v) => {
    const t = String(v).replace(/\s+/g, ' ').trim();
    if (t.length >= 6 && !out.includes(t)) out.push(t);
  };
  for (const m of String(texte || '').match(ODONYME_RE) || []) {
    // La forme complete d'abord : c'est la plus specifique.
    pousser(m);
    const nu = sansPrefixeGenerique(m);
    if (nu) pousser(nu);
    if (out.length >= ODONYMES_MAX) break;
  }
  return out.slice(0, ODONYMES_MAX);
}
