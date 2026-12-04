/* Le fond des cartes, commun à la carte publique et à l'administration :
 * celui que l'espace a choisi (city_branding.default_basemap), sinon celui de
 * la base pour le thème (basemaps_v2). Les noms de lieux s'écrivent dans la
 * langue du lieu : les styles d'OpenFreeMap affichent l'anglais quand il
 * existe (« 9th arrondissement »). Les bâtiments en relief viennent des mêmes
 * tuiles (outils.js, relief). */

export const BUILDINGS_SOURCE_URL = 'https://tiles.openfreemap.org/planet'

// Rampes de couleur par hauteur, claire et ardoise pour le sombre
export const BUILDINGS_COLOR_LIGHT = [
  'interpolate',
  ['linear'],
  ['coalesce', ['get', 'render_height'], 10],
  0,
  '#e8e4e0',
  20,
  '#d5d0cc',
  60,
  '#bfc5cc',
  150,
  '#a0b0c0',
  300,
  '#8fa8bd',
]
export const BUILDINGS_COLOR_DARK = [
  'interpolate',
  ['linear'],
  ['coalesce', ['get', 'render_height'], 10],
  0,
  '#252f45',
  20,
  '#2b3752',
  60,
  '#334160',
  150,
  '#3d4c70',
  300,
  '#475782',
]

const OSM_FALLBACK = {
  name: 'osm-fallback',
  kind: 'raster',
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '© OpenStreetMap contributors',
}

/**
 * Choisit le fond de carte : basemap configurée de la ville en priorité (elle prime
 * sur le thème, comme sur la carte publique), sinon heuristiques de thème.
 */
export function pickBasemap(basemaps, { preferred, theme = 'light' } = {}) {
  const list = Array.isArray(basemaps) ? basemaps : []
  const lc = (s) => String(s || '').toLowerCase()

  if (preferred) {
    const bm = list.find((b) => lc(b.name) === lc(preferred) || lc(b.label) === lc(preferred))
    if (bm) return bm
  }
  // Parmi les fonds du thème, celui marqué `is_default` prime sur l'ordre de tri
  const sameTheme = list.filter((b) => lc(b.theme) === theme)
  let bm = sameTheme.find((b) => b.is_default) || sameTheme[0]
  if (bm) return bm
  const darkKeys = ['dark', 'noir', 'sombre', 'night', 'nuit']
  const lightKeys = ['light', 'clair', 'day', 'jour', 'positron', 'osm', 'streets', 'standard']
  const keys = theme === 'dark' ? darkKeys : lightKeys
  bm = list.find((b) => keys.some((k) => lc(b.label).includes(k) || lc(b.name).includes(k)))
  if (bm) return bm
  return list.find((b) => b.is_default) || list[0] || OSM_FALLBACK
}

// Les polices des étiquettes de nos couches, servies avec les styles d'OpenFreeMap
export const GLYPHES = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf'
export const POLICE = ['Noto Sans Bold']

/** Remplace, dans une expression d'étiquette, le nom anglais par le nom local. */
function nomLocal(expression) {
  if (!Array.isArray(expression)) return expression
  if (expression[0] === 'get' && expression[1] === 'name_en') return ['get', 'name']
  return expression.map(nomLocal)
}

function styleRaster(fond) {
  return {
    version: 8,
    glyphs: GLYPHES,
    sources: { fond: { type: 'raster', tiles: [fond.url], tileSize: 256, maxzoom: 19, attribution: fond.attribution || '' } },
    layers: [{ id: 'fond', type: 'raster', source: 'fond' }],
  }
}

const styles = new Map()

/** Le style MapLibre complet d'un fond (lu une fois par visite). Sans réponse
 * lisible, son adresse : MapLibre le lit alors lui-même, noms anglais compris. */
export function styleDuFond(fond) {
  if (fond.kind !== 'vector' || !fond.style_url) return Promise.resolve(styleRaster(fond))
  if (!styles.has(fond.style_url)) {
    styles.set(fond.style_url, fetch(fond.style_url).then((r) => r.json()).then((style) => {
      for (const couche of style.layers) {
        if (couche.layout?.['text-field']) couche.layout['text-field'] = nomLocal(couche.layout['text-field'])
      }
      return style
    }).catch(() => {
      styles.delete(fond.style_url)
      return fond.style_url
    }))
  }
  return styles.get(fond.style_url)
}

/** Le fond à montrer : celui choisi par le visiteur, sinon celui de l'espace pour le thème. */
export function choisirFond(espace, theme, nomChoisi) {
  const choisi = nomChoisi && espace.fonds.find((f) => f.name === nomChoisi)
  return choisi || pickBasemap(espace.fonds, { preferred: espace.fondPrefere, theme })
}

/** Les fonds proposés au visiteur : un plan par thème, puis les photos aériennes. */
export function fondsProposes(espace) {
  return espace.fonds.filter((f) => f.kind === 'raster' || f.is_default || f.theme === 'dark')
}
