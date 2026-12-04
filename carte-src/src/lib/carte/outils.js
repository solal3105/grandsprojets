/* Petits gestes sur la carte MapLibre, communs aux trois modules. */
import { emprise } from '@admin/geo.js'
import { BUILDINGS_COLOR_DARK, BUILDINGS_COLOR_LIGHT, BUILDINGS_SOURCE_URL } from '@admin/carte.js'

/* Nos sources et couches portent le préfixe « op- » : elles survivent au
 * changement de fond (garderNosCouches). Celles marquées « sous » passent sous
 * les noms de rues et de lieux du fond, qui restent lisibles. */
export const SOUS_LES_NOMS = { 'op:place': 'sous' }

/** La première couche de texte du fond, sous laquelle se glissent nos tracés. */
export function premiereEtiquette(map) {
  return map.getStyle().layers.find((c) => c.type === 'symbol' && !c.id.startsWith('op-'))?.id
}

/** Pour map.setStyle : le nouveau fond, avec nos sources et nos couches à leur place. */
export function garderNosCouches(avant, apres) {
  if (!avant) return apres
  const nos = avant.layers.filter((c) => c.id.startsWith('op-'))
  const sous = nos.filter((c) => c.metadata?.['op:place'] === 'sous')
  const dessus = nos.filter((c) => c.metadata?.['op:place'] !== 'sous')
  const i = apres.layers.findIndex((c) => c.type === 'symbol')
  const fond = apres.layers
  const couches = i < 0 ? [...fond, ...sous, ...dessus] : [...fond.slice(0, i), ...sous, ...fond.slice(i), ...dessus]
  const sources = { ...apres.sources }
  for (const [id, source] of Object.entries(avant.sources)) if (id.startsWith('op-')) sources[id] = source
  return { ...apres, sources, layers: couches }
}

/** Ajoute une source GeoJSON, ou remplace ses données si elle existe. */
export function poserSource(map, id, donnees, options = {}) {
  const source = map.getSource(id)
  if (source) source.setData(donnees)
  else map.addSource(id, { type: 'geojson', data: donnees, ...options })
}

/** Ajoute une couche ; celles marquées « sous » vont sous les noms du fond. */
export function poserCouche(map, couche) {
  if (map.getLayer(couche.id)) return
  map.addLayer(couche, couche.metadata?.['op:place'] === 'sous' ? premiereEtiquette(map) : undefined)
}

/** Les pointillés d'un style saisi (« 8,4 ») pour MapLibre, ou rien. */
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

/* Les bâtiments en relief, comme le mode 3D de la carte actuelle et de
 * l'administration (mêmes tuiles, mêmes teintes). */
const BATIMENTS = 'op-batiments'
export function relief(map, actif, theme) {
  if (!actif) {
    if (map.getLayer(BATIMENTS)) map.removeLayer(BATIMENTS)
    return
  }
  if (!map.getSource(`${BATIMENTS}-src`)) map.addSource(`${BATIMENTS}-src`, { type: 'vector', url: BUILDINGS_SOURCE_URL })
  const couleur = theme === 'dark' ? BUILDINGS_COLOR_DARK : BUILDINGS_COLOR_LIGHT
  if (map.getLayer(BATIMENTS)) {
    map.setPaintProperty(BATIMENTS, 'fill-extrusion-color', couleur)
    return
  }
  poserCouche(map, {
    id: BATIMENTS,
    type: 'fill-extrusion',
    source: `${BATIMENTS}-src`,
    'source-layer': 'building',
    minzoom: 13,
    metadata: SOUS_LES_NOMS,
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': couleur,
      'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, ['coalesce', ['get', 'render_height'], 10]],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': 0.9,
    },
  })
}

/* Une carte posée dans une page qui défile : un doigt fait défiler la page,
 * deux doigts (ou Ctrl et la molette) déplacent la carte, et MapLibre le dit
 * en français. */
export const GESTES_DANS_LA_PAGE = {
  cooperativeGestures: true,
  locale: {
    'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl et la molette pour zoomer sur la carte',
    'CooperativeGesturesHandler.MacHelpText': '⌘ et la molette pour zoomer sur la carte',
    'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
  },
}

/** Replie l'attribution, que MapLibre ouvre au chargement : sur une carte posée
 * dans une page, elle en cache le bas. Son bouton la rouvre. */
export function replierAttribution(map) {
  map.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')
}
