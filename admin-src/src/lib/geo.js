/* Tracés des projets : lecture d'un fichier GeoJSON, emprise, résumé en mots. */

/** Ramène un GeoJSON (collection, entité ou géométrie seule) à une liste d'entités. */
export function entitesDe(geojson) {
  if (!geojson || typeof geojson !== 'object') return []
  if (geojson.type === 'FeatureCollection') return (geojson.features || []).filter((f) => f?.geometry)
  if (geojson.type === 'Feature') return geojson.geometry ? [geojson] : []
  if (geojson.type && geojson.coordinates) return [{ type: 'Feature', geometry: geojson, properties: {} }]
  if (geojson.type === 'GeometryCollection') return (geojson.geometries || []).map((g) => ({ type: 'Feature', geometry: g, properties: {} }))
  return []
}

export const collection = (entites) => ({ type: 'FeatureCollection', features: entites })

// Pas de push(...liste) : au-delà de quelques dizaines de milliers de points
// (un tracé importé d'un SIG), l'appel dépasse ce que la pile accepte
function points(geometrie, sortie) {
  if (!geometrie) return
  const c = geometrie.coordinates
  const ajouter = (liste) => { for (const p of liste) sortie.push(p) }
  switch (geometrie.type) {
    case 'Point': sortie.push(c); break
    case 'MultiPoint': case 'LineString': ajouter(c); break
    case 'MultiLineString': case 'Polygon': c.forEach(ajouter); break
    case 'MultiPolygon': c.forEach((p) => p.forEach(ajouter)); break
    case 'GeometryCollection': (geometrie.geometries || []).forEach((g) => points(g, sortie)); break
  }
}

/** L'emprise [[ouest, sud], [est, nord]] des entités, ou null. */
export function emprise(entites) {
  const tous = []
  entites.forEach((f) => points(f.geometry, tous))
  if (!tous.length) return null
  // Une boucle plutôt que Math.min(...tous), pour la même raison
  let [o, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [x, y] of tous) {
    if (x < o) o = x
    if (x > e) e = x
    if (y < s) s = y
    if (y > n) n = y
  }
  return [[o, s], [e, n]]
}

const FAMILLES = [
  { types: ['Point', 'MultiPoint'], un: 'point', plusieurs: 'points' },
  { types: ['LineString', 'MultiLineString'], un: 'ligne', plusieurs: 'lignes' },
  { types: ['Polygon', 'MultiPolygon'], un: 'zone', plusieurs: 'zones' },
]

/** « 2 zones et 1 ligne » : ce que contient un tracé, en mots. */
export function resumeTrace(entites) {
  const morceaux = FAMILLES
    .map((f) => [f, entites.filter((e) => f.types.includes(e.geometry?.type)).length])
    .filter(([, n]) => n > 0)
    .map(([f, n]) => `${n} ${n > 1 ? f.plusieurs : f.un}`)
  if (morceaux.length <= 1) return morceaux[0] || ''
  return `${morceaux.slice(0, -1).join(', ')} et ${morceaux.at(-1)}`
}

/** Le point où poser le repère d'un tracé : le point lui-même, le milieu
 * d'une ligne, le centre de l'emprise d'une zone (première entité). */
export function pointRepere(entites) {
  const g = entites.find((f) => f.geometry)?.geometry
  if (!g) return null
  const c = g.coordinates
  switch (g.type) {
    case 'Point': return c
    case 'MultiPoint': return c[0] || null
    case 'LineString': return c[Math.floor(c.length / 2)] || null
    case 'MultiLineString': return c[0]?.[Math.floor(c[0].length / 2)] || null
    default: {
      const b = emprise([{ geometry: g }])
      return b ? [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2] : null
    }
  }
}
