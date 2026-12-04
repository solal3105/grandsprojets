/* Le fond de carte : celui que l'espace a choisi (city_branding.default_basemap),
 * sinon celui de la base pour le thème (basemaps_v2), choisi par la même règle
 * que l'administration. Les noms de lieux s'écrivent dans la langue du lieu :
 * les styles d'OpenFreeMap affichent l'anglais quand il existe (« 9th
 * arrondissement »). */
import { pickBasemap } from '@admin/carte.js'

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

/** Le style MapLibre complet d'un fond (lu une fois par visite). */
export function styleDuFond(fond) {
  if (fond.kind !== 'vector' || !fond.style_url) return Promise.resolve(styleRaster(fond))
  if (!styles.has(fond.style_url)) {
    styles.set(fond.style_url, fetch(fond.style_url).then((r) => r.json()).then((style) => {
      for (const couche of style.layers) {
        if (couche.layout?.['text-field']) couche.layout['text-field'] = nomLocal(couche.layout['text-field'])
      }
      return style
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
