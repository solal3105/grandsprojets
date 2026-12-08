/* Les signalements sur la carte : regroupés de loin en pastilles qui disent
 * combien ils sont, puis chacun en goutte à la couleur et à l'icône de sa
 * catégorie (celles que la collectivité a réglées). Le signalement ouvert
 * grossit et se détache des autres. */
import { POLICE } from './nouvelle.js'
import { poserCouche, poserSource } from './outils.js'
import { decalagePicto, nomPicto, preparerPictos } from './pictos.js'

export const SOURCE = 'op-signalements'
const GROUPES = 'op-signalements-groupes'
const OMBRES = 'op-signalements-ombres'
const NOMBRES = 'op-signalements-nombres'
const HALO = 'op-signalements-halo'
const REPERES = 'op-signalements-reperes'
const CHOISI = 'op-signalement-choisi'
export const INTERACTIVES = [REPERES, GROUPES]
const REPLI = { couleur: '#64748b', icone: 'fa-solid fa-circle-exclamation' }

const picto = (categories, grand = false) => ['match', ['get', 'c'],
  ...categories.flatMap((c) => [c.cle, nomPicto(c.couleur, c.icone, grand)]), nomPicto(REPLI.couleur, REPLI.icone, grand)]

/** Les teintes des pastilles de groupe : l'encre du thème, jamais une couleur de donnée. */
export const teintesGroupes = (theme) => (theme === 'dark'
  ? { fond: 'rgb(38, 38, 38)', texte: '#ffffff', bord: 'rgba(255, 255, 255, 0.18)' }
  : { fond: '#ffffff', texte: 'rgb(23, 23, 23)', bord: 'rgba(0, 0, 0, 0.08)' })

export function poserSignalements(map, geojson, categories, theme) {
  const t = teintesGroupes(theme)
  preparerPictos(map, [...categories, REPLI].flatMap((c) => [nomPicto(c.couleur, c.icone), nomPicto(c.couleur, c.icone, true)]))
  poserSource(map, SOURCE, geojson, { cluster: true, clusterRadius: 48, clusterMaxZoom: 14 })
  const taille = ['step', ['get', 'point_count'], 17, 10, 21, 50, 26, 200, 32]
  poserCouche(map, {
    id: OMBRES, type: 'circle', source: SOURCE, filter: ['has', 'point_count'],
    paint: { 'circle-color': '#000000', 'circle-opacity': 0.22, 'circle-blur': 0.9, 'circle-radius': ['+', taille, 5], 'circle-translate': [0, 2] },
  })
  poserCouche(map, {
    id: GROUPES, type: 'circle', source: SOURCE, filter: ['has', 'point_count'],
    paint: { 'circle-color': t.fond, 'circle-radius': taille, 'circle-stroke-color': t.bord, 'circle-stroke-width': 1 },
  })
  poserCouche(map, {
    id: NOMBRES, type: 'symbol', source: SOURCE, filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': POLICE, 'text-size': 13, 'text-allow-overlap': true },
    paint: { 'text-color': t.texte },
  })
  poserCouche(map, {
    id: HALO, type: 'circle', source: SOURCE, filter: ['!', ['has', 'point_count']],
    paint: { 'circle-radius': 22, 'circle-blur': 0.8, 'circle-color': '#000000', 'circle-translate': [0, -16], 'circle-opacity': ['case', ['boolean', ['feature-state', 'survol'], false], 0.18, 0] },
  })
  poserCouche(map, {
    id: REPERES, type: 'symbol', source: SOURCE, filter: ['!', ['has', 'point_count']],
    layout: { 'icon-image': picto(categories), 'icon-anchor': 'bottom', 'icon-offset': decalagePicto(), 'icon-allow-overlap': true, 'symbol-sort-key': ['-', 0, ['id']] },
    paint: { 'icon-opacity-transition': { duration: 300 } },
  })
  poserCouche(map, {
    id: CHOISI, type: 'symbol', source: SOURCE, filter: ['==', ['id'], -1],
    layout: { 'icon-image': picto(categories, true), 'icon-anchor': 'bottom', 'icon-offset': decalagePicto(true), 'icon-allow-overlap': true },
  })
  return [CHOISI, REPERES, HALO, NOMBRES, GROUPES, OMBRES, SOURCE]
}

/** Recolore les pastilles de groupe au changement de thème. */
export function teinterGroupes(map, theme) {
  const t = teintesGroupes(theme)
  if (map.getLayer(GROUPES)) {
    map.setPaintProperty(GROUPES, 'circle-color', t.fond)
    map.setPaintProperty(GROUPES, 'circle-stroke-color', t.bord)
  }
  if (map.getLayer(NOMBRES)) map.setPaintProperty(NOMBRES, 'text-color', t.texte)
}

/** Met un signalement en avant (`n`), ou rend tout (`null`). */
export function mettreEnAvant(map, n) {
  if (map.getLayer(CHOISI)) map.setFilter(CHOISI, ['all', ['!', ['has', 'point_count']], ['==', ['id'], n ?? -1]])
  if (map.getLayer(REPERES)) map.setPaintProperty(REPERES, 'icon-opacity', n == null ? 1 : ['case', ['==', ['id'], n], 0, 0.45])
}

/** Ouvre un groupe : la carte zoome jusqu'à le défaire. */
export async function ouvrirGroupe(map, f) {
  const zoom = await map.getSource(SOURCE).getClusterExpansionZoom(f.properties.cluster_id)
  map.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.3, duration: 700 })
}
