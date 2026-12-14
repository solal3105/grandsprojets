/**
 * Le point d'un profil en long que l'on survole, montré sur la carte de la réponse : une pastille sur son tracé. La
 * source et ses calques se posent au premier survol (et de nouveau après un changement de fond ou de réponse, qui les
 * retire avec les autres calques de la réponse).
 */
import { poserCouche, stylePose } from '@/lib/carte/outils.js'
import { VIOLET } from './carte.js'

const SOURCE = 'dg-jalon'
const VIDE = { type: 'FeatureCollection', features: [] }

/** Montre le point [longitude, latitude] sur la carte, ou le retire (null). */
export function montrerLeJalon(map, lonLat) {
  if (!map || !stylePose(map)) return
  if (!map.getSource(SOURCE)) {
    if (!lonLat) return
    map.addSource(SOURCE, { type: 'geojson', data: VIDE })
    poserCouche(map, { id: 'dg-jalon-bord', type: 'circle', source: SOURCE, paint: { 'circle-radius': 9, 'circle-color': '#ffffff', 'circle-opacity': 0.95 } })
    poserCouche(map, { id: 'dg-jalon', type: 'circle', source: SOURCE, paint: { 'circle-radius': 6, 'circle-color': VIOLET } })
  }
  map.getSource(SOURCE).setData(lonLat ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: lonLat }, properties: {} }] } : VIDE)
}
