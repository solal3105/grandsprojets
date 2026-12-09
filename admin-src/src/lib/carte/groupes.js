/* Les repères regroupés de loin : une pastille à l'encre du thème qui dit
 * combien de repères elle tient, que l'on ouvre en zoomant. Les signalements
 * et les repères des projets les partagent ; chaque source a les siennes,
 * nommées d'après elle. */
import { POLICE, poserCouche } from './outils.js'

/** Les options d'une source dont les repères se regroupent. */
export const REGROUPER = { cluster: true, clusterRadius: 48, clusterMaxZoom: 14 }

/** Les teintes des pastilles de groupe : l'encre du thème, jamais une couleur de donnée. */
export const teintesGroupes = (theme) => (theme === 'dark'
  ? { fond: 'rgb(38, 38, 38)', texte: '#ffffff', bord: 'rgba(255, 255, 255, 0.18)' }
  : { fond: '#ffffff', texte: 'rgb(23, 23, 23)', bord: 'rgba(0, 0, 0, 0.08)' })

const noms = (source) => ({ ombres: `${source}-ombres`, groupes: `${source}-groupes`, nombres: `${source}-nombres` })

/** La couche qu'on survole et qu'on clique pour ouvrir un groupe. */
export const coucheGroupes = (source) => noms(source).groupes

/** Pose les pastilles des groupes de la source ; rend leurs couches, du dessus au dessous. */
export function poserGroupes(map, source, theme) {
  const n = noms(source)
  const t = teintesGroupes(theme)
  const taille = ['step', ['get', 'point_count'], 17, 10, 21, 50, 26, 200, 32]
  poserCouche(map, {
    id: n.ombres, type: 'circle', source, filter: ['has', 'point_count'],
    paint: { 'circle-color': '#000000', 'circle-opacity': 0.22, 'circle-blur': 0.9, 'circle-radius': ['+', taille, 5], 'circle-translate': [0, 2] },
  })
  poserCouche(map, {
    id: n.groupes, type: 'circle', source, filter: ['has', 'point_count'],
    paint: { 'circle-color': t.fond, 'circle-radius': taille, 'circle-stroke-color': t.bord, 'circle-stroke-width': 1 },
  })
  poserCouche(map, {
    id: n.nombres, type: 'symbol', source, filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': POLICE, 'text-size': 13, 'text-allow-overlap': true },
    paint: { 'text-color': t.texte },
  })
  return [n.nombres, n.groupes, n.ombres]
}

/** Recolore les pastilles de la source au changement de thème. */
export function teinterGroupes(map, source, theme) {
  const n = noms(source)
  const t = teintesGroupes(theme)
  if (map.getLayer(n.groupes)) {
    map.setPaintProperty(n.groupes, 'circle-color', t.fond)
    map.setPaintProperty(n.groupes, 'circle-stroke-color', t.bord)
  }
  if (map.getLayer(n.nombres)) map.setPaintProperty(n.nombres, 'text-color', t.texte)
}

/**
 * Ouvre un groupe : la carte zoome jusqu'à le défaire. Mapbox rend ce zoom à
 * un rappel, pas à une promesse : attendre la valeur de retour donnait la
 * source elle-même, la carte recevait un zoom qui n'est pas un nombre et ne se
 * redessinait plus (gel sur un clic de pastille, décembre 2026).
 */
export function ouvrirGroupe(map, source, f) {
  map.getSource(source)?.getClusterExpansionZoom(f.properties.cluster_id, (erreur, zoom) => {
    if (erreur || !Number.isFinite(zoom)) return
    map.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.3, duration: 700 })
  })
}
