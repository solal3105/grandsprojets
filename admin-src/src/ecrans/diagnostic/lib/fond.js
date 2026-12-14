/**
 * Le fond de la carte du diagnostic : le plan Mapbox en gris (thème
 * monochrome), sans pictogrammes ni arrêts, pour s'effacer derrière les
 * données ; de nuit en sombre. Il se pose comme les autres fonds
 * (nouvelleCarte), sa configuration seule lui est propre. La vue de la
 * conversation (useConversation) le change : la vue satellite (la photo
 * aérienne de Mapbox, avec les noms des rues), une lumière (aube, jour,
 * crépuscule, nuit), les bâtiments et les arbres en volume, les couleurs du
 * plan et les noms écrits sur la carte. Quand elle remonte le temps
 * (epoque.js), le fond est la photo d'aujourd'hui, sur laquelle l'image de
 * l'époque se pose (vue-carte.js).
 */
import { epoqueDeLaVue } from './epoque.js'

const LUMIERES = { aube: 'dawn', jour: 'day', crepuscule: 'dusk', nuit: 'night' }
// Les couleurs du plan : le gris habituel, qui s'efface derrière les données, les couleurs du plan de Mapbox, ou leur version pâle.
const THEMES = { gris: 'monochrome', couleurs: 'default', douces: 'faded' }
// Les noms écrits sur la carte : aucun, ceux qui situent (communes, quartiers, rues, l'habituel), ou tous (lieux, commerces, arrêts).
function noms(choix) {
  const situer = choix !== 'aucun', tout = choix === 'tous'
  return { showPlaceLabels: situer, showRoadLabels: situer, showPointOfInterestLabels: tout, showTransitLabels: tout }
}

export function fondDiagnostic(sombre, vue = {}) {
  const ancienne = epoqueDeLaVue(vue)
  if (vue.fond === 'satellite' || ancienne) {
    // Une photo reste de jour quel que soit le thème : la nuit l'assombrirait jusqu'à ne plus rien y lire.
    // Sous une époque, les routes d'aujourd'hui ne se tracent pas sur l'image d'hier ; les noms restent, pour s'y retrouver.
    return {
      name: 'diagnostic-satellite',
      kind: 'vector',
      style_url: 'mapbox://styles/mapbox/standard-satellite',
      config: { lightPreset: LUMIERES[vue.lumiere] || 'day', ...noms(vue.noms), showRoadsAndTransit: !ancienne },
    }
  }
  return {
    name: 'diagnostic',
    kind: 'vector',
    style_url: 'mapbox://styles/mapbox/standard',
    config: {
      theme: THEMES[vue.couleurs] || THEMES.gris,
      lightPreset: LUMIERES[vue.lumiere] || (sombre ? 'night' : 'day'),
      ...noms(vue.noms),
      show3dObjects: Boolean(vue.volumes),
    },
  }
}

/**
 * Les encres de la carte (étiquettes, contours, halos) : claires sur un fond
 * sombre, c'est-à-dire de nuit, au crépuscule et sur une photo, foncées sinon.
 * Une carte ancienne est dessinée sur un papier clair : ses encres sont foncées.
 */
export function carteSombre(sombre, vue = {}) {
  const ancienne = epoqueDeLaVue(vue)
  if (ancienne) return ancienne.nature !== 'dessin'
  return vue.fond === 'satellite' || (vue.lumiere ? ['crepuscule', 'nuit'].includes(vue.lumiere) : sombre)
}

/**
 * Le fond des images de carte posées dans un document (note PDF, rapport) : le
 * Plan IGN de la Géoplateforme, passé en gris pour s'effacer derrière les
 * données. Les conditions de Mapbox interdisent ses cartes dans un document
 * imprimé ou une image figée sans droit d'impression : un document ne montre
 * donc jamais le plan Mapbox, seulement les tuiles ouvertes de l'IGN.
 */
export const FOND_DOCUMENT = {
  name: 'diagnostic-document',
  kind: 'raster',
  url: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
  attribution: '© IGN Plan IGN',
}

/** Le gris du fond d'un document : sans couleur, éclairci. */
export const GRIS_DOCUMENT = { 'raster-saturation': -1, 'raster-brightness-min': 0.3, 'raster-contrast': -0.15 }

/** Le crédit de ce fond, écrit sous l'image comme sous une photo. */
export const CREDIT = '© IGN Plan IGN'
