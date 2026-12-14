/* Petits gestes sur la carte, communs aux trois modules. */
import { emprise } from '../geo.js'

/** Les polices que Mapbox sert pour nos étiquettes. */
export const POLICE = ['DIN Pro Bold']

/** Ce que dit une carte posée dans une page qui défile à qui la touche d'un doigt ou tourne la
 * molette sans touche (GESTES_DANS_LA_PAGE, nouvelle.js) : les mêmes mots sous Mapbox et sous
 * MapLibre, qui dessine la carte postale. */
export const MOTS_DES_GESTES = {
  ctrl: 'Ctrl et la molette pour zoomer sur la carte',
  cmd: '⌘ et la molette pour zoomer sur la carte',
  doigts: 'Deux doigts pour déplacer la carte',
}

/* Nos sources et couches portent le préfixe « op- » : elles survivent au
 * changement de fond (changerFond, nouvelle.js). Celles marquées « sous »
 * passent sous les noms des lieux du fond, qui restent lisibles, mais
 * au-dessus des routes et des bâtiments. Celles marquées « contexte » (les
 * couches de l'espace, comme les transports) se rangent sous les nôtres :
 * au-dessus des routes, sous les projets. Celles marquées « sol » se posent
 * dans la rue, sous les bâtiments en volume, qui les cachent comme ils
 * cachent le trottoir (une emprise vue au niveau de la rue). Celles marquées
 * « fond » couvrent le fond lui-même, sous ses routes et ses noms : une
 * photographie ou une carte ancienne posée sur celle d'aujourd'hui. Les
 * autres (repères) passent au-dessus de tout. */
export const SOUS_LES_NOMS = { 'op:place': 'sous' }
export const CONTEXTE = { 'op:place': 'contexte' }
export const AU_SOL = { 'op:place': 'sol' }
export const SUR_LE_FOND = { 'op:place': 'fond' }

const place = (c) => c.metadata?.['op:place']
const rang = (c) => ({ fond: -1, contexte: 0, sol: 0, sous: 1 })[place(c)] ?? 2

/* Sur un plan Mapbox, ces places sont des étages du style : « top » passe
 * sous les noms des lieux, « middle » sous les bâtiments, « bottom » sous les
 * routes. Sur une photo, sans étages, une couche se pose sous la première des
 * nôtres qui doit la couvrir. */
const ETAGES = { sous: 'top', contexte: 'middle', sol: 'middle', fond: 'bottom' }
// Un plan Mapbox a des étages ; une photo posée seule n'en a pas
const surUnPlan = (map) => map.getSlots().length > 0

/* Les plans Mapbox éclairent ce qu'ils portent (la nuit assombrit tout) : nos
 * couches gardent leurs vraies couleurs, de jour comme de nuit. */
const LUMIERE = {
  line: ['line'], fill: ['fill'], circle: ['circle'], symbol: ['icon', 'text'],
  'fill-extrusion': ['fill-extrusion'], raster: ['raster'], hillshade: ['hillshade'],
}
function eclairee(couche) {
  const paint = { ...couche.paint }
  for (const prefixe of LUMIERE[couche.type] || []) paint[`${prefixe}-emissive-strength`] ??= 1
  return { ...couche, paint }
}

/** Le style posé sur la carte, ou rien tant qu'il se charge (Mapbox refuse alors de le décrire). */
export function stylePose(map) {
  try {
    return map.getStyle()
  } catch {
    return null
  }
}

/** Ajoute une source GeoJSON, ou remplace ses données si elle existe. */
export function poserSource(map, id, donnees, options = {}) {
  const source = map.getSource(id)
  if (source) source.setData(donnees)
  else map.addSource(id, { type: 'geojson', data: donnees, ...options })
}

/**
 * Ajoute une couche à sa place ; celles marquées « sous » vont sous les noms du
 * fond. `avant` la glisse sous une autre des nôtres, posée sans place.
 */
export function poserCouche(map, couche, avant) {
  if (map.getLayer(couche.id)) return
  const sansEtage = eclairee(couche)
  delete sansEtage.slot
  if (avant && map.getLayer(avant)) {
    map.addLayer(sansEtage, avant)
    return
  }
  if (surUnPlan(map)) {
    map.addLayer(ETAGES[place(couche)] ? { ...sansEtage, slot: ETAGES[place(couche)] } : sansEtage)
    return
  }
  const dessus = map.getStyle().layers.find((c) => c.id.startsWith('op-') && rang(c) > rang(couche))
  map.addLayer(sansEtage, dessus?.id)
}

/** Les pointillés d'un style saisi (« 8,4 ») pour la carte, ou rien. */
export function pointilles(dash) {
  const valeurs = String(dash || '').split(/[\s,]+/).map(Number).filter((n) => n > 0)
  return valeurs.length >= 2 ? valeurs : undefined
}

/** Cadre la carte sur des entités, avec la place prise par le panneau. */
export function cadrer(map, entites, { maxZoom = 16, duree = 1200, marge = 60 } = {}) {
  const boite = emprise(entites)
  if (!boite) return
  map.fitBounds(boite, { padding: marge, maxZoom, duration: duree, essential: true })
}

/**
 * Rapproche la carte de ce qu'on vient de choisir, sans jamais reculer : on
 * s'en approche jusqu'au zoom donné, on garde le zoom de qui regardait déjà de
 * plus près, et la carte ne recule que si le choix déborde de la vue.
 */
export function approcher(map, entites, { zoom = 17, duree = 1200, marge = 60 } = {}) {
  const boite = emprise(entites)
  const camera = boite && map.cameraForBounds(boite, { padding: marge, maxZoom: 22 })
  if (!camera) return
  const actuel = map.getZoom()
  const cible = camera.zoom < actuel ? camera.zoom : Math.max(actuel, Math.min(camera.zoom, zoom))
  map.easeTo({ center: camera.center, zoom: cible, duration: duree, essential: true })
}

/* Les bâtiments en relief : les volumes du plan Mapbox, qu'on allume en mode
 * 3D (une photo n'en a pas). */
export function relief(map, actif) {
  if (surUnPlan(map)) map.setConfigProperty('basemap', 'show3dObjects', actif)
}

/** Replie l'attribution, que Mapbox ouvre au chargement : sur une carte posée
 * dans une page, elle en cache le bas. Son bouton la rouvre. */
export function replierAttribution(map) {
  map.getContainer().querySelector('.mapboxgl-ctrl-attrib')?.classList.remove('mapboxgl-compact-show')
}
