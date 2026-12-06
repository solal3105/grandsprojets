/* ============================================================================
   LA VUE AÉRIENNE DE L'IGN

   L'image aérienne d'un projet, cadrée sur sa forme, et la sonde qui vérifie
   que la Géoplateforme couvre bien le lieu.
   ============================================================================ */

import { sha256Hex } from '../http.mjs';
import { centroidOf, geometryExtentKm } from './geometrie.mjs';
import { fetchCapped, UA } from './reseau.mjs';

/* ─── Vue aérienne du lieu, via la Géoplateforme de l'IGN ───

   Service public, gratuit, sans clé, et surtout JUSTE PAR CONSTRUCTION : elle
   ne prétend pas montrer le projet, elle montre l'endroit où il se trouve. Elle
   remplace la recherche par proximité pour tous les projets dont aucune source
   ne publie de visuel, ce qui est le cas de la totalité de ceux qui viennent
   d'un avis de marché public.

   Le service répond TOUJOURS 200, même hors de sa zone de couverture, où il
   rend une image uniforme de quelques kilo-octets. Aucun code d'erreur ne
   signale ce cas : c'est la sonde plus bas qui le reconnaît. */
const IGN_WMS = 'https://data.geopf.fr/wms-r/wms';
const IGN_COUCHE_AERIENNE = 'HR.ORTHOIMAGERY.ORTHOPHOTOS';
export const IGN_CREDIT = 'Vue aérienne IGN, BD ORTHO (Géoplateforme)';
// Format de la vignette. Le 16/9 exact est celui de la couverture d'une fiche :
// toute autre proportion serait recadrée à l'affichage.
export const IGN_LARGEUR_PX = 1280;
export const IGN_HAUTEUR_PX = 720;
const IGN_RATIO = IGN_LARGEUR_PX / IGN_HAUTEUR_PX;
/* Largeur de terrain montrée, en mètres. Le plancher tient à la résolution de
   la prise de vue, environ 20 cm par pixel : en dessous, le service agrandit et
   l'image devient une bouillie de toitures. Le plafond suit la taille maximale
   d'une emprise de projet déjà admise ailleurs dans ce fichier, et reste
   lisible : à 1 400 mètres on distingue encore les rues et les îlots. */
const IGN_LARGEUR_MIN_M = 220;
const IGN_LARGEUR_MAX_M = 1600;
// Marge autour de l'emprise : un projet collé aux bords de sa vignette se lit
// mal, on montre aussi ce qu'il y a autour.
const IGN_MARGE = 1.6;
const METRES_PAR_DEGRE_LAT = 111320;

function borner(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

/* URL d'une vue aérienne cadrée sur une géométrie de projet.
   Le cadrage suit la proportion de l'IMAGE et non celle de la géométrie, sans
   quoi le service étirerait la prise de vue. */
export function vueAerienneUrl(geometry, { couche = IGN_COUCHE_AERIENNE, largeurPx = IGN_LARGEUR_PX, hauteurPx = IGN_HAUTEUR_PX } = {}) {
  const centre = centroidOf(geometry);
  if (!centre) return null;
  const etendue = geometryExtentKm(geometry);
  const largeurM = borner(
    Math.max(etendue.w * 1000, etendue.h * 1000 * IGN_RATIO) * IGN_MARGE,
    IGN_LARGEUR_MIN_M,
    IGN_LARGEUR_MAX_M
  );
  const dLat = (largeurM / IGN_RATIO) / 2 / METRES_PAR_DEGRE_LAT;
  const dLng = (largeurM / 2) / (METRES_PAR_DEGRE_LAT * Math.cos((centre.lat * Math.PI) / 180));
  return bboxWmsUrl(
    [centre.lat - dLat, centre.lng - dLng, centre.lat + dLat, centre.lng + dLng],
    { couche, largeurPx, hauteurPx }
  );
}

/* Requête GetMap. En WMS 1.3.0 et EPSG:4326, l'ordre des coordonnées de la
   boîte est latitude puis longitude, l'inverse de l'ordre GeoJSON : inverser
   les deux rend une image de l'autre bout du monde, sans aucune erreur. */
function bboxWmsUrl([minLat, minLng, maxLat, maxLng], { couche, largeurPx, hauteurPx }) {
  const u = new URL(IGN_WMS);
  const p = {
    SERVICE: 'WMS',
    VERSION: '1.3.0',
    REQUEST: 'GetMap',
    LAYERS: couche,
    STYLES: '',
    CRS: 'EPSG:4326',
    BBOX: [minLat, minLng, maxLat, maxLng].map((n) => n.toFixed(6)).join(','),
    WIDTH: String(largeurPx),
    HEIGHT: String(hauteurPx),
    FORMAT: 'image/jpeg',
  };
  for (const [k, v] of Object.entries(p)) u.searchParams.set(k, v);
  return u.toString();
}

// Taille des sondes de couverture : assez grande pour que deux zones réellement
// couvertes ne rendent jamais la même image, assez petite pour ne rien coûter.
const IGN_SONDE_PX = 64;
const IGN_SONDE_DELTA = 0.004;
// Point volontairement hors de tout territoire français, en plein golfe de
// Guinée : ce que le service y répond EST son image de « rien à montrer ».
const IGN_SONDE_VIDE = [0, 0, IGN_SONDE_DELTA, IGN_SONDE_DELTA];

// Poids en dessous duquel une vue aérienne au format de couverture est une
// image uniforme, donc un trou de couverture. Mesures : 92 ko sur un cadrage
// serré, 227 ko sur le plus large, contre quelques kilo-octets pour du vide.
export const AERIEN_OCTETS_MIN = 20000;

export const estVueAerienne = (u) => typeof u === 'string' && u.startsWith(IGN_WMS);

async function empreinteVueAerienne(bbox) {
  const url = bboxWmsUrl(bbox, { couche: IGN_COUCHE_AERIENNE, largeurPx: IGN_SONDE_PX, hauteurPx: IGN_SONDE_PX / 2 });
  const r = await fetchCapped(url, { headers: UA }, 8000, 200000, true);
  if (!r || !r.data?.byteLength) return null;
  return sha256Hex(new Uint8Array(r.data));
}

/* La commune est-elle couverte par la prise de vue aérienne ?
   On compare l'image du centre de la commune à celle d'un point hors
   couverture, mesurée dans la même génération plutôt qu'inscrite en dur : le
   jour où l'IGN change d'encodeur, une empreinte figée dans le code aurait
   déclaré la France entière hors couverture.
   Si le service ne répond pas à la sonde, on ne sait rien de la couverture, et
   on répond oui. Répondre non privait toute la commune de vue aérienne pour une
   lenteur passagère du service (Saint-Genis-Laval et Faugères sur le banc, le
   10/11/2026, deux communes couvertes) ; et aucune fiche ne peut pour autant
   pointer sur une image morte ou vide, puisque la phase de création télécharge
   chaque vue aérienne, écarte celles qui ne viennent pas et celles qui sont
   vides (AERIEN_OCTETS_MIN). */
export async function couvertureVueAerienne(lat, lng) {
  try {
    /* Deux essais : une seule réponse lente du service suffisait à priver
       toute la commune de vue aérienne (Saint-Genis-Laval, 10/11/2026 : deux
       fiches sans aucune image alors que la commune est couverte). */
    let ici = null; let rien = null;
    for (let essai = 0; essai < 2 && (!ici || !rien); essai++) {
      [ici, rien] = await Promise.all([
        ici || empreinteVueAerienne([lat - IGN_SONDE_DELTA, lng - IGN_SONDE_DELTA, lat + IGN_SONDE_DELTA, lng + IGN_SONDE_DELTA]),
        rien || empreinteVueAerienne(IGN_SONDE_VIDE),
      ]);
    }
    if (!ici || !rien) {
      console.warn('[demo-generate] sonde de couverture aérienne sans réponse : vues aériennes gardées, vérifiées à la création');
      return true;
    }
    return ici !== rien;
  } catch (e) {
    console.warn('[demo-generate] sonde de couverture aérienne :', e?.message);
    return true;
  }
}
