/* Les tracés des projets sur la carte : une couche de lignes par catégorie
 * (chacune garde son épaisseur et ses pointillés), les zones remplies sous les
 * noms du fond, un halo au survol, et le tracé du projet choisi qui se
 * dessine. Chaque projet a aussi son repère, la goutte des signalements à la
 * couleur et à l'icône de sa catégorie : sur chacun de ses points, et pour un
 * projet sans point, au milieu de son tracé ou dans sa zone, pour qu'un petit
 * projet se voie et se clique de loin. De loin, les repères se regroupent en
 * pastilles qui disent combien ils sont. Les couleurs et styles sont ceux que
 * la collectivité a réglés. */
import { degradeJusqua, enTrace } from './animer.js'
import { REGROUPER, coucheGroupes, ouvrirGroupe, poserGroupes, teinterGroupes } from './groupes.js'
import { SOUS_LES_NOMS, pointilles, poserCouche, poserSource } from './outils.js'
import { decalagePicto, nomPicto, preparerPictos } from './pictos.js'
import { reperesDe } from './reperes.js'

export const SOURCE = 'op-projets'
export const CHOISI = 'op-projet-choisi'
const ZONES = 'op-projets-zones'
const HALO = 'op-projets-halo'
const TRACE = 'op-projet-trace'
const ligne = (i) => `op-projets-ligne-${i}`
const SOURCE_REPERES = 'op-projets-reperes'
const REPERES = 'op-projets-repere'
const REPERE_CHOISI = 'op-projet-repere-choisi'
const GROUPES = coucheGroupes(SOURCE_REPERES)
const ICONE_REPLI = 'fa-solid fa-location-dot'

const survole = ['boolean', ['feature-state', 'survol'], false]
// Un projet qui attend sa validation (administration) : son tracé pâli, son point évidé
const aValider = ['boolean', ['get', 'aValider'], false]

/** La couleur de chaque catégorie, en expression Mapbox. */
const couleurs = (categories, repli) => (categories.length
  ? ['match', ['get', 'category'], ...categories.flatMap((c) => [c.cle, c.couleur]), repli]
  : repli)

/** Les lignes d'une catégorie par couche, et celles des projets sans catégorie réglée. */
const famillesDeLignes = (categories, repli) => [
  ...categories.map((c, i) => ({ id: ligne(i), filtre: ['==', ['get', 'category'], c.cle], style: c.style, couleur: c.couleur })),
  { id: ligne('autres'), filtre: ['!', ['in', ['get', 'category'], ['literal', categories.map((c) => c.cle)]]], style: {}, couleur: repli },
]
const GEOMETRIES = { zones: ['==', ['geometry-type'], 'Polygon'], lignes: ['!=', ['geometry-type'], 'Point'] }

/** Les couches que l'on rend interactives (survol, clic). */
export const coucheInteractives = (categories) => [REPERE_CHOISI, REPERES, GROUPES, ZONES, ...categories.map((_, i) => ligne(i)), ligne('autres')]

/** Le projet d'une entité survolée ou cliquée ; null pour un groupe de repères. */
export const projetDe = (f) => (f.properties.cluster ? null : f.properties.id)

/** Ouvre un groupe de repères : la carte zoome jusqu'à le défaire. */
export const ouvrirGroupeProjets = (map, f) => ouvrirGroupe(map, SOURCE_REPERES, f)

/** Recolore les pastilles des groupes de repères au changement de thème. */
export const teinterReperes = (map, theme) => teinterGroupes(map, SOURCE_REPERES, theme)

// Les repères posés sur chaque carte, pour les filtrer sans les recalculer
const reperesPoses = new WeakMap()

// Sans aucune catégorie, le repère commun : Mapbox refuse un « match » sans branche, et les projets n'auraient aucun repère
const picto = (categories, repli, grand = false) => {
  const commun = nomPicto(repli, ICONE_REPLI, grand)
  if (!categories.length) return commun
  return ['match', ['get', 'category'], ...categories.flatMap((c) => [c.cle, nomPicto(c.couleur, c.icone || ICONE_REPLI, grand)]), commun]
}

/** Pose les projets ; `avecAValider` dessine à part ceux qui attendent leur validation. */
export function poserProjets(map, traces, categories, repli, { avecAValider = false, theme = 'light' } = {}) {
  const couleur = couleurs(categories, repli)
  poserSource(map, SOURCE, traces, { promoteId: 'id' })
  const reperes = reperesDe(traces)
  reperesPoses.set(map, reperes.features)
  // Les repères dessinés d'avance : Mapbox figerait la carte s'ils s'ajoutaient sous le pointeur (pictos.js)
  preparerPictos(map, [...categories.map((c) => [c.couleur, c.icone || ICONE_REPLI]), [repli, ICONE_REPLI]].flatMap(([c, i]) => [nomPicto(c, i), nomPicto(c, i, true)]))
  poserSource(map, SOURCE_REPERES, reperes, REGROUPER)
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
    id: TRACE, type: 'line', source: CHOISI,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 4, 14, 6.5, 17, 10],
      'line-gradient': degradeJusqua('#000', 0),
    },
  })

  const groupes = poserGroupes(map, SOURCE_REPERES, theme)
  poserCouche(map, {
    id: REPERES, type: 'symbol', source: SOURCE_REPERES, filter: ['!', ['has', 'point_count']],
    layout: { 'icon-image': picto(categories, repli), 'icon-anchor': 'bottom', 'icon-offset': decalagePicto(), 'icon-allow-overlap': true },
    paint: { 'icon-opacity': avecAValider ? ['case', aValider, 0.5, 1] : 1, 'icon-opacity-transition': { duration: 300 } },
  })
  poserCouche(map, {
    id: REPERE_CHOISI, type: 'symbol', source: SOURCE_REPERES, filter: ['==', ['get', 'id'], -1],
    layout: { 'icon-image': picto(categories, repli, true), 'icon-anchor': 'bottom', 'icon-offset': decalagePicto(true), 'icon-allow-overlap': true },
  })
  return [REPERE_CHOISI, REPERES, ...groupes, TRACE, ...familles.map((f) => f.id), HALO, ZONES, CHOISI, SOURCE_REPERES, SOURCE]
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
  for (const [id, geometrie] of [[ZONES, GEOMETRIES.zones], [HALO, GEOMETRIES.lignes]]) {
    if (map.getLayer(id)) map.setFilter(id, ['all', geometrie, garde])
  }
  // Les groupes recomptent ce qu'on garde : le filtre agit sur la source des repères
  const tous = reperesPoses.get(map)
  const garder = (p) => (!actives.length || actives.includes(p.category)) && (!ids || ids.includes(p.id))
  if (tous) map.getSource(SOURCE_REPERES)?.setData({ type: 'FeatureCollection', features: tous.filter((f) => garder(f.properties)) })
}

/** Met un projet en avant (son tracé redessiné à sa couleur, sa surface plus
 * pleine ; les autres restent tels quels) ; `null` rend tout. */
export function mettreEnAvant(map, categories, id, entites, couleur) {
  const familles = [...categories.map((_, i) => ligne(i)), ligne('autres')]
  for (const f of familles) {
    if (!map.getLayer(f)) continue
    const base = map.getLayer(f).metadata?.['op:opacite'] ?? 0.9
    // Le tracé choisi est redessiné au-dessus, en entier : sa ligne de base s'efface
    map.setPaintProperty(f, 'line-opacity', id == null ? base : ['case', ['==', ['get', 'id'], id], 0, base])
  }
  if (map.getLayer(ZONES)) {
    const base = map.getLayer(ZONES).metadata['op:opacite']
    map.setPaintProperty(ZONES, 'fill-opacity', id == null ? base : ['case', ['==', ['get', 'id'], id], 0.34, base])
  }
  // Son repère grossit et passe devant ceux des autres
  if (map.getLayer(REPERE_CHOISI)) map.setFilter(REPERE_CHOISI, ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], id ?? -1]])
  if (map.getLayer(REPERES)) map.setFilter(REPERES, id == null ? ['!', ['has', 'point_count']] : ['all', ['!', ['has', 'point_count']], ['!=', ['get', 'id'], id]])
  const lignes = id == null ? [] : entites.map((f) => ({ type: 'Feature', properties: {}, geometry: enTrace(f.geometry) })).filter((f) => f.geometry)
  map.getSource(CHOISI)?.setData({ type: 'FeatureCollection', features: lignes })
  if (map.getLayer(TRACE)) map.setPaintProperty(TRACE, 'line-gradient', degradeJusqua(couleur, 0))
  return TRACE
}
