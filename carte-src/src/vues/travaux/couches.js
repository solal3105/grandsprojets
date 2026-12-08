/* Les chantiers sur la carte, à la couleur que la collectivité a réglée pour
 * Travaux : les emprises remplies sous les noms du fond, les tracés, et les
 * chantiers ponctuels en repères (pastilles de loin, gouttes à l'icône du
 * chantier de près). La date choisie filtre tout sans relire la liste. */
import { degradeJusqua } from '@admin/carte/animer.js'
import { SOUS_LES_NOMS, poserCouche, poserSource } from '@admin/carte/outils.js'
import { decalagePicto, nomPicto, preparerPictos } from '@admin/carte/pictos.js'

export const SOURCE = 'op-chantiers'
export const CHOISI = 'op-chantier-choisi'
const ZONES = 'op-chantiers-zones'
const LIGNES = 'op-chantiers-lignes'
const PASTILLES = 'op-chantiers-pastilles'
const REPERES = 'op-chantiers-reperes'
const TRACE = 'op-chantier-trace'
const PRES = 13.5 // le zoom où les pastilles deviennent des repères

export const INTERACTIVES = [ZONES, LIGNES, PASTILLES, REPERES]
const survole = ['boolean', ['feature-state', 'survol'], false]

const ouvertLe = (jour) => ['all', ['<=', ['get', 'd'], jour], ['>=', ['get', 'f'], jour]]
const FORMES = {
  [ZONES]: ['==', ['geometry-type'], 'Polygon'],
  [LIGNES]: ['!=', ['geometry-type'], 'Point'],
  [PASTILLES]: ['==', ['geometry-type'], 'Point'],
  [REPERES]: ['==', ['geometry-type'], 'Point'],
}

export function poserChantiers(map, geojson, couleur, jour) {
  preparerPictos(map, geojson.features.filter((f) => f.geometry?.type === 'Point').map((f) => nomPicto(couleur, f.properties.i ?? '')))
  poserSource(map, SOURCE, geojson)
  poserSource(map, CHOISI, { type: 'FeatureCollection', features: [] }, { lineMetrics: true })
  const filtre = (id) => ['all', FORMES[id], ouvertLe(jour)]
  poserCouche(map, {
    id: ZONES, type: 'fill', source: SOURCE, metadata: SOUS_LES_NOMS, filter: filtre(ZONES),
    paint: { 'fill-color': couleur, 'fill-opacity': ['case', survole, 0.42, 0.22], 'fill-opacity-transition': { duration: 300 } },
  })
  poserCouche(map, {
    id: LIGNES, type: 'line', source: SOURCE, filter: filtre(LIGNES),
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': couleur,
      'line-width': ['interpolate', ['linear'], ['zoom'], 11, ['case', survole, 3, 1.5], 16, ['case', survole, 7, 4]],
      'line-opacity': 0.95,
      'line-opacity-transition': { duration: 350 },
    },
  })
  poserCouche(map, {
    id: PASTILLES, type: 'circle', source: SOURCE, maxzoom: PRES, filter: filtre(PASTILLES),
    paint: {
      'circle-color': couleur,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 2.5, PRES, ['case', survole, 8, 5.5]],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 9, 0.5, PRES, 1.5],
      'circle-opacity-transition': { duration: 350 },
      'circle-stroke-opacity-transition': { duration: 350 },
    },
  })
  poserCouche(map, {
    id: REPERES, type: 'symbol', source: SOURCE, minzoom: PRES, filter: filtre(REPERES),
    layout: {
      'icon-image': ['concat', nomPicto(couleur, ''), ['get', 'i']],
      'icon-anchor': 'bottom',
      'icon-offset': decalagePicto(),
      'icon-allow-overlap': true,
      'symbol-sort-key': ['get', 'd'],
    },
    paint: { 'icon-opacity-transition': { duration: 350 } },
  })
  poserCouche(map, {
    id: TRACE, type: 'line', source: CHOISI,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 16, 7], 'line-gradient': degradeJusqua(couleur, 0) },
  })
  return [TRACE, REPERES, PASTILLES, LIGNES, ZONES, CHOISI, SOURCE]
}

/** Ne montre que les chantiers ouverts ce jour-là (en jours depuis 1970). */
export function filtrerParJour(map, jour) {
  for (const id of INTERACTIVES) if (map.getLayer(id)) map.setFilter(id, ['all', FORMES[id], ouvertLe(jour)])
}

/** Met un chantier en avant ; `null` rend tout. Rend la couche à dessiner. */
export function mettreEnAvant(map, id, entite, couleur) {
  const eteint = (plein) => (id == null ? plein : ['case', ['==', ['id'], id], plein, plein * 0.25])
  if (map.getLayer(ZONES)) map.setPaintProperty(ZONES, 'fill-opacity', id == null ? ['case', survole, 0.42, 0.22] : ['case', ['==', ['id'], id], 0.4, 0.06])
  if (map.getLayer(LIGNES)) map.setPaintProperty(LIGNES, 'line-opacity', id == null ? 0.95 : ['case', ['==', ['id'], id], 0, 0.22])
  if (map.getLayer(PASTILLES)) {
    map.setPaintProperty(PASTILLES, 'circle-opacity', eteint(1))
    map.setPaintProperty(PASTILLES, 'circle-stroke-opacity', eteint(1))
  }
  if (map.getLayer(REPERES)) map.setPaintProperty(REPERES, 'icon-opacity', eteint(1))
  const g = entite?.geometry
  const lignes = !g || /Point/.test(g.type) ? [] : [g.type === 'Polygon'
    ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: g.coordinates[0] } }
    : g.type === 'MultiPolygon'
      ? { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: g.coordinates.map((p) => p[0]) } }
      : { type: 'Feature', properties: {}, geometry: g }]
  map.getSource(CHOISI)?.setData({ type: 'FeatureCollection', features: lignes })
  if (map.getLayer(TRACE)) map.setPaintProperty(TRACE, 'line-gradient', degradeJusqua(couleur, 0))
  return TRACE
}
