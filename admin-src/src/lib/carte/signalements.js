/* Les signalements sur la carte : regroupés de loin en pastilles qui disent
 * combien ils sont, puis chacun en goutte à la couleur et à l'icône de sa
 * catégorie (celles que la collectivité a réglées). Le signalement ouvert
 * grossit et se détache des autres. */
import { REGROUPER, ouvrirGroupe as ouvrir, poserGroupes, teinterGroupes as teinter } from './groupes.js'
import { poserCouche, poserSource } from './outils.js'
import { decalagePicto, nomPicto, preparerPictos } from './pictos.js'

export const SOURCE = 'op-signalements'
const HALO = 'op-signalements-halo'
const REPERES = 'op-signalements-reperes'
const CHOISI = 'op-signalement-choisi'
export const INTERACTIVES = [REPERES, `${SOURCE}-groupes`]
const REPLI = { couleur: '#64748b', icone: 'fa-solid fa-circle-exclamation' }

const picto = (categories, grand = false) => ['match', ['get', 'c'],
  ...categories.flatMap((c) => [c.cle, nomPicto(c.couleur, c.icone, grand)]), nomPicto(REPLI.couleur, REPLI.icone, grand)]

export function poserSignalements(map, geojson, categories, theme) {
  preparerPictos(map, [...categories, REPLI].flatMap((c) => [nomPicto(c.couleur, c.icone), nomPicto(c.couleur, c.icone, true)]))
  poserSource(map, SOURCE, geojson, REGROUPER)
  const groupes = poserGroupes(map, SOURCE, theme)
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
  return [CHOISI, REPERES, HALO, ...groupes, SOURCE]
}

/** Recolore les pastilles de groupe au changement de thème. */
export const teinterGroupes = (map, theme) => teinter(map, SOURCE, theme)

/** Met un signalement en avant (`n`), ou rend tout (`null`). */
export function mettreEnAvant(map, n) {
  if (map.getLayer(CHOISI)) map.setFilter(CHOISI, ['all', ['!', ['has', 'point_count']], ['==', ['id'], n ?? -1]])
  if (map.getLayer(REPERES)) map.setPaintProperty(REPERES, 'icon-opacity', n == null ? 1 : ['case', ['==', ['id'], n], 0, 0.45])
}

/** Ouvre un groupe : la carte zoome jusqu'à le défaire. */
export const ouvrirGroupe = (map, f) => ouvrir(map, SOURCE, f)
