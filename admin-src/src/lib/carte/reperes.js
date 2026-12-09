/* Où poser le repère de chaque projet : sur chacun de ses points, et pour un
 * projet sans point, un seul, dans sa plus grande zone ou au milieu de sa plus
 * longue ligne. Sans Mapbox ni page : les essais le lisent tel quel. */
import { emprise, pointRepresentatif } from '../geo.js'

// La taille d'une entité : la diagonale de son emprise
const etendue = (f) => {
  const boite = emprise([f])
  return boite ? Math.hypot(boite[1][0] - boite[0][0], boite[1][1] - boite[0][1]) : 0
}

/** Les repères des projets : un par point, ou un seul posé dans la plus grande zone ou sur la plus longue ligne. */
export function reperesDe(traces) {
  const parProjet = new Map()
  for (const f of traces?.features || []) {
    if (!f.geometry) continue
    if (!parProjet.has(f.properties.id)) parProjet.set(f.properties.id, [])
    parProjet.get(f.properties.id).push(f)
  }
  const reperes = []
  const poser = (f, position) => position && reperes.push({ type: 'Feature', geometry: { type: 'Point', coordinates: position }, properties: { id: f.properties.id, category: f.properties.category, aValider: f.properties.aValider } })
  for (const entites of parProjet.values()) {
    const points = entites.filter((f) => f.geometry.type === 'Point' || f.geometry.type === 'MultiPoint')
    if (points.length) {
      for (const f of points) for (const c of f.geometry.type === 'Point' ? [f.geometry.coordinates] : f.geometry.coordinates) poser(f, c)
      continue
    }
    const zones = entites.filter((f) => /Polygon/.test(f.geometry.type))
    const candidates = zones.length ? zones : entites
    const plusGrande = candidates.reduce((a, f) => (etendue(f) > etendue(a) ? f : a))
    poser(plusGrande, pointRepresentatif(plusGrande.geometry))
  }
  return { type: 'FeatureCollection', features: reperes }
}
