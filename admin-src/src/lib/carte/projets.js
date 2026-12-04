/* Les tracés des projets sur la carte : une couche de lignes par catégorie
 * (chacune garde son épaisseur et ses pointillés), les zones remplies sous les
 * noms du fond, un halo au survol, et le tracé du projet choisi qui se
 * dessine. Les couleurs et styles sont ceux que la collectivité a réglés. */
import { degradeJusqua } from './animer.js'
import { SOUS_LES_NOMS, pointilles, poserCouche, poserSource } from './outils.js'

export const SOURCE = 'op-projets'
export const CHOISI = 'op-projet-choisi'
const ZONES = 'op-projets-zones'
const HALO = 'op-projets-halo'
const POINTS = 'op-projets-points'
const TRACE = 'op-projet-trace'
const ligne = (i) => `op-projets-ligne-${i}`

const survole = ['boolean', ['feature-state', 'survol'], false]
// Un projet qui attend sa validation (administration) : son tracé pâli, son point évidé
const aValider = ['boolean', ['get', 'aValider'], false]

/** La couleur de chaque catégorie, en expression MapLibre. */
const couleurs = (categories, repli) => (categories.length
  ? ['match', ['get', 'category'], ...categories.flatMap((c) => [c.cle, c.couleur]), repli]
  : repli)

/** Les lignes d'une catégorie par couche, et celles des projets sans catégorie réglée. */
const famillesDeLignes = (categories, repli) => [
  ...categories.map((c, i) => ({ id: ligne(i), filtre: ['==', ['get', 'category'], c.cle], style: c.style, couleur: c.couleur })),
  { id: ligne('autres'), filtre: ['!', ['in', ['get', 'category'], ['literal', categories.map((c) => c.cle)]]], style: {}, couleur: repli },
]
const GEOMETRIES = { zones: ['==', ['geometry-type'], 'Polygon'], lignes: ['!=', ['geometry-type'], 'Point'], points: ['==', ['geometry-type'], 'Point'] }

/** Les couches que l'on rend interactives (survol, clic). */
export const coucheInteractives = (categories) => [ZONES, POINTS, ...categories.map((_, i) => ligne(i)), ligne('autres')]

/** Pose les projets ; `avecAValider` dessine à part ceux qui attendent leur validation. */
export function poserProjets(map, traces, categories, repli, { avecAValider = false } = {}) {
  const couleur = couleurs(categories, repli)
  poserSource(map, SOURCE, traces, { promoteId: 'id' })
  poserSource(map, CHOISI, { type: 'FeatureCollection', features: [] }, { lineMetrics: true })

  const opaciteZones = ['case', survole, 0.38, categories.length
    ? ['match', ['get', 'category'], ...categories.flatMap((c) => [c.cle, Number(c.style.fillOpacity) || 0.18]), 0.18]
    : 0.18]
  poserCouche(map, {
    id: ZONES, type: 'fill', source: SOURCE,
    metadata: { ...SOUS_LES_NOMS, 'op:opacite': opaciteZones },
    filter: GEOMETRIES.zones,
    paint: {
      'fill-color': categories.length
        ? ['match', ['get', 'category'], ...categories.flatMap((c) => [c.cle, c.style.fillColor && /^#|^rgb/.test(c.style.fillColor) ? c.style.fillColor : c.couleur]), repli]
        : repli,
      'fill-opacity': opaciteZones,
      'fill-opacity-transition': { duration: 300 },
    },
  })
  poserCouche(map, {
    id: HALO, type: 'line', source: SOURCE,
    filter: GEOMETRIES.lignes,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': couleur, 'line-width': 16, 'line-blur': 8, 'line-opacity': ['case', survole, 0.45, 0] },
  })

  // Une couche par catégorie : l'épaisseur et les pointillés ne se lisent pas dans la donnée
  const familles = famillesDeLignes(categories, repli)
  for (const f of familles) {
    const epaisseur = Number(f.style.weight) || 3
    const dash = pointilles(f.style.dashArray)
    const facteur = ['case', survole, 1.7, 1]
    const opacite = Number(f.style.opacity) || 0.9
    const base = avecAValider ? ['case', aValider, opacite * 0.4, opacite] : opacite
    poserCouche(map, {
      id: f.id, type: 'line', source: SOURCE,
      filter: ['all', GEOMETRIES.lignes, f.filtre],
      metadata: { 'op:opacite': base },
      layout: { 'line-cap': dash ? 'butt' : 'round', 'line-join': 'round' },
      paint: {
        'line-color': f.couleur,
        'line-width': ['interpolate', ['linear'], ['zoom'], 10, ['*', epaisseur * 0.7, facteur], 14, ['*', epaisseur, facteur], 17, ['*', epaisseur * 1.9, facteur]],
        'line-opacity': base,
        'line-opacity-transition': { duration: 350 },
        ...(dash ? { 'line-dasharray': dash } : {}),
      },
    })
  }

  poserCouche(map, {
    id: POINTS, type: 'circle', source: SOURCE,
    filter: GEOMETRIES.points,
    paint: {
      'circle-color': avecAValider ? ['case', aValider, '#ffffff', couleur] : couleur,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 4, 16, ['case', survole, 10, 7]],
      'circle-stroke-color': avecAValider ? ['case', aValider, couleur, '#ffffff'] : '#ffffff',
      'circle-stroke-width': avecAValider ? ['case', aValider, 3, 2] : 2,
      'circle-opacity-transition': { duration: 300 },
      'circle-stroke-opacity-transition': { duration: 300 },
    },
  })

  poserCouche(map, {
    id: TRACE, type: 'line', source: CHOISI,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 4, 14, 6.5, 17, 10],
      'line-gradient': degradeJusqua('#000', 0),
    },
  })
  return [TRACE, POINTS, ...familles.map((f) => f.id), HALO, ZONES, CHOISI, SOURCE]
}

/** Ne garde que les catégories choisies (toutes si aucune) et, si la liste en
 * est donnée, que ces projets-là (une recherche). */
export function filtrerProjets(map, categories, actives, ids = null) {
  const garde = ['all',
    actives.length ? ['in', ['get', 'category'], ['literal', actives]] : true,
    ids ? ['in', ['get', 'id'], ['literal', ids]] : true]
  for (const f of famillesDeLignes(categories)) {
    if (map.getLayer(f.id)) map.setFilter(f.id, ['all', GEOMETRIES.lignes, f.filtre, garde])
  }
  for (const [id, geometrie] of [[ZONES, GEOMETRIES.zones], [HALO, GEOMETRIES.lignes], [POINTS, GEOMETRIES.points]]) {
    if (map.getLayer(id)) map.setFilter(id, ['all', geometrie, garde])
  }
}

/** Met un projet en avant (les autres s'effacent) et dessine son tracé ; `null` rend tout. */
export function mettreEnAvant(map, categories, id, entites, couleur) {
  const familles = [...categories.map((_, i) => ligne(i)), ligne('autres')]
  for (const f of familles) {
    if (!map.getLayer(f)) continue
    const base = map.getLayer(f).metadata?.['op:opacite'] ?? 0.9
    // Le tracé choisi est redessiné au-dessus, en entier : sa ligne de base s'efface
    map.setPaintProperty(f, 'line-opacity', id == null ? base : ['case', ['==', ['get', 'id'], id], 0, 0.16])
  }
  if (map.getLayer(ZONES)) {
    map.setPaintProperty(ZONES, 'fill-opacity', id == null
      ? map.getLayer(ZONES).metadata['op:opacite']
      : ['case', ['==', ['get', 'id'], id], 0.34, 0.05])
  }
  if (map.getLayer(POINTS)) {
    const opacite = id == null ? 1 : ['case', ['==', ['get', 'id'], id], 1, 0.3]
    map.setPaintProperty(POINTS, 'circle-opacity', opacite)
    map.setPaintProperty(POINTS, 'circle-stroke-opacity', opacite)
  }
  const lignes = id == null ? [] : entites.filter((f) => f.geometry.type !== 'Point' && f.geometry.type !== 'MultiPoint')
    .map((f) => (f.geometry.type === 'Polygon' ? { ...f, geometry: { type: 'LineString', coordinates: f.geometry.coordinates[0] } } : f))
  map.getSource(CHOISI)?.setData({ type: 'FeatureCollection', features: lignes })
  if (map.getLayer(TRACE)) map.setPaintProperty(TRACE, 'line-gradient', degradeJusqua(couleur, 0))
  return TRACE
}
