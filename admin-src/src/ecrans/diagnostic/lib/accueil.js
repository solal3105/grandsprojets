/**
 * La carte d'accueil sur MapLibre : les contours des communes du territoire,
 * l'aperçu de chaque couche de données (une source par couche), et la zone que
 * l'on trace. Pendant le chargement du territoire, une couche ne montre que la
 * part déjà lue de ses objets (filtre sur leur rang `o`) ; ensuite tout est
 * affiché, sauf les couches retirées dans la légende.
 *
 * Les calques d'accueil commencent par « acc- » : `retirerAccueil` les ôte
 * quand la carte passe à une réponse, sauf ceux du tracé (`poserTrace`).
 */
import { VIOLET } from './carte.js'
import { objetsApercu } from './apercu.js'

const VIDE = { type: 'FeatureCollection', features: [] }
const id = (k) => `acc-${k}`
const zoom = (a, b) => ['interpolate', ['linear'], ['zoom'], 10, a, 15, b]

/** Pose les contours des communes, sous le tracé. */
export function poserAccueil(map, { contour, sombre }) {
  if (!map.getSource(id('communes'))) map.addSource(id('communes'), { type: 'geojson', data: contour || VIDE })
  else map.getSource(id('communes')).setData(contour || VIDE)
  if (!map.getLayer(id('communes'))) map.addLayer({ id: id('communes'), type: 'line', source: id('communes'), paint: { 'line-color': VIOLET, 'line-width': 1, 'line-opacity': sombre ? 0.55 : 0.35 } }, map.getLayer(id('trace-fond')) ? id('trace-fond') : undefined)
}

/** Pose les calques du tracé, au-dessus de tout : la zone qu'on trace se voit à l'accueil comme sur une réponse. */
export function poserTrace(map) {
  if (!map.getSource(id('trace'))) map.addSource(id('trace'), { type: 'geojson', data: VIDE })
  const ajouter = (calque) => { if (!map.getLayer(calque.id)) map.addLayer(calque) }
  ajouter({ id: id('trace-fond'), type: 'fill', source: id('trace'), filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': VIOLET, 'fill-opacity': 0.12 } })
  ajouter({ id: id('trace-trait'), type: 'line', source: id('trace'), filter: ['!=', ['geometry-type'], 'Point'], paint: { 'line-color': VIOLET, 'line-width': 2.5 } })
  ajouter({ id: id('trace-sommets'), type: 'circle', source: id('trace'), filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#ffffff', 'circle-stroke-color': VIOLET, 'circle-stroke-width': 2 } })
}

/** Pose l'aperçu des couches, sous le contour des communes, toutes cachées : `montrerPart` les révèle. */
export function poserApercu(map, apercu, cles, couleurs, { sombre }) {
  const avant = map.getLayer(id('communes')) ? id('communes') : undefined
  if (apercu.voies?.f.length && !map.getSource(id('voies'))) {
    map.addSource(id('voies'), { type: 'geojson', data: objetsApercu({ g: 'lignes', f: apercu.voies.f }) })
    map.addLayer({ id: id('voies'), type: 'line', source: id('voies'), layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': sombre ? '#6f6b80' : '#a9a4bd', 'line-width': zoom(0.5, 1.6), 'line-opacity': 0.85 } }, avant)
  }
  for (const k of cles) {
    if (map.getSource(id(k))) continue
    const c = apercu.couches[k], couleur = couleurs[k]
    map.addSource(id(k), { type: 'geojson', data: objetsApercu(c) })
    if (c.g === 'points') {
      map.addLayer({ id: id(k), type: 'circle', source: id(k), layout: { visibility: 'none' }, paint: { 'circle-color': couleur, 'circle-radius': zoom(1.7, 4), 'circle-opacity': 0.85, 'circle-stroke-color': sombre ? '#0a0a0a' : '#ffffff', 'circle-stroke-width': zoom(0, 0.8) } }, avant)
    } else {
      // Une couche qui porte un volume de passages (w, de 0 à 100) : les lignes les plus fréquentées plus épaisses et plus nettes.
      const w = ['coalesce', ['get', 'w'], 50]
      map.addLayer({ id: id(k), type: 'line', source: id(k), layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': couleur, 'line-width': c.w ? zoom(['+', 0.3, ['*', w, 0.02]], ['+', 0.8, ['*', w, 0.05]]) : zoom(1, 2.6), 'line-opacity': c.w ? ['+', 0.2, ['*', w, 0.0065]] : 0.85 } }, avant)
    }
  }
}

/** Montre la part `part` (0 à 1) d'une couche de l'aperçu ; `visible` faux la cache. */
export function montrerPart(map, k, part, visible = true) {
  if (!map.getLayer(id(k))) return
  map.setFilter(id(k), part >= 1 ? null : ['<=', ['get', 'o'], part])
  map.setLayoutProperty(id(k), 'visibility', visible && part > 0 ? 'visible' : 'none')
}

/** Dessine le tracé en cours, ou la zone tracée. */
export function dessinerTrace(map, features) {
  map.getSource(id('trace'))?.setData({ type: 'FeatureCollection', features })
}

/** Retire l'aperçu et les contours (la carte montre une réponse) ; le tracé reste. */
export function retirerAccueil(map) {
  const style = map.getStyle()
  if (!style) return
  for (const l of [...style.layers].reverse()) if (l.id.startsWith('acc-') && !l.id.startsWith(id('trace'))) map.removeLayer(l.id)
  for (const s of Object.keys(style.sources)) if (s.startsWith('acc-') && s !== id('trace')) map.removeSource(s)
}

/** Remonte les calques du tracé au-dessus de tout ce qui a été dessiné depuis. */
export function traceAuDessus(map) {
  for (const x of ['trace-fond', 'trace-trait', 'trace-sommets']) if (map.getLayer(id(x))) map.moveLayer(id(x))
}
