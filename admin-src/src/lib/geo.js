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

const distance = ([x1, y1], [x2, y2]) => Math.hypot((x2 - x1) * Math.cos((y1 * Math.PI) / 180), y2 - y1)
const longueur = (ligne) => ligne.reduce((t, p, i) => (i ? t + distance(ligne[i - 1], p) : 0), 0)

// Le point à mi-longueur d'une ligne
function milieu(ligne) {
  let reste = longueur(ligne) / 2
  for (let i = 1; i < ligne.length; i++) {
    const d = distance(ligne[i - 1], ligne[i])
    if (d >= reste && d > 0) {
      const k = reste / d
      return [ligne[i - 1][0] + (ligne[i][0] - ligne[i - 1][0]) * k, ligne[i - 1][1] + (ligne[i][1] - ligne[i - 1][1]) * k]
    }
    reste -= d
  }
  return ligne[0]
}

const aire = (anneau) => anneau.reduce((a, p, i) => a + (i ? anneau[i - 1][0] * p[1] - p[0] * anneau[i - 1][1] : 0), 0) / 2

function dedans([x, y], anneau) {
  let oui = false
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i]
    const [xj, yj] = anneau[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) oui = !oui
  }
  return oui
}

/** Le point [lon, lat] est-il dans la surface (Polygon ou MultiPolygon, trous compris) ? */
export function contient(geometrie, point) {
  if (!point) return false
  const dansPolygone = (anneaux) => dedans(point, anneaux[0]) && !anneaux.slice(1).some((trou) => dedans(point, trou))
  if (geometrie?.type === 'Polygon') return dansPolygone(geometrie.coordinates)
  if (geometrie?.type === 'MultiPolygon') return geometrie.coordinates.some(dansPolygone)
  return false
}

// Un point dans la zone : son centre de gravité, ou, pour une zone en croissant
// qui ne le contient pas, le milieu de la plus longue corde horizontale qui la traverse
function dansLaZone(anneau) {
  const a = aire(anneau)
  if (a) {
    let cx = 0
    let cy = 0
    for (let i = 1; i < anneau.length; i++) {
      const f = anneau[i - 1][0] * anneau[i][1] - anneau[i][0] * anneau[i - 1][1]
      cx += (anneau[i - 1][0] + anneau[i][0]) * f
      cy += (anneau[i - 1][1] + anneau[i][1]) * f
    }
    const centre = [cx / (6 * a), cy / (6 * a)]
    if (dedans(centre, anneau)) return centre
  }
  const [[, s], [, n]] = emprise([{ geometry: { type: 'Polygon', coordinates: [anneau] } }])
  let meilleur = anneau[0]
  let corde = 0
  for (let k = 1; k < 10; k++) {
    const y = s + ((n - s) * k) / 10
    const x = []
    for (let i = 1; i < anneau.length; i++) {
      const [[x1, y1], [x2, y2]] = [anneau[i - 1], anneau[i]]
      if ((y1 > y) !== (y2 > y)) x.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1))
    }
    x.sort((p, q) => p - q)
    for (let i = 1; i < x.length; i += 2) {
      if (x[i] - x[i - 1] > corde) {
        corde = x[i] - x[i - 1]
        meilleur = [(x[i] + x[i - 1]) / 2, y]
      }
    }
  }
  return meilleur
}

/**
 * Où poser le repère d'une géométrie : le point lui-même, le milieu de la plus
 * longue ligne, un point à l'intérieur de la plus grande zone ; null sans coordonnées.
 */
export function pointRepresentatif(geometrie) {
  const c = geometrie?.coordinates
  switch (geometrie?.type) {
    case 'Point': return c
    case 'MultiPoint': return c[0] ?? null
    case 'LineString': return c.length ? milieu(c) : null
    case 'MultiLineString': return c.length ? milieu(c.reduce((a, l) => (longueur(l) > longueur(a) ? l : a))) : null
    case 'Polygon': return c[0]?.length ? dansLaZone(c[0]) : null
    case 'MultiPolygon': return c.length ? dansLaZone(c.reduce((a, p) => (Math.abs(aire(p[0])) > Math.abs(aire(a[0])) ? p : a))[0]) : null
    case 'GeometryCollection': return pointRepresentatif(geometrie.geometries?.[0])
    default: return null
  }
}
