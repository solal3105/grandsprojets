/* Les calculs de caméra de la scène, sans carte : ils ne dépendent pas de
 * la position de la caméra au moment de l'appel, ce que `fitBounds` ne sait
 * pas faire pendant une plongée en globe (centre décalé à Ambilly, zoom bien
 * trop large à Angers). */

/** Centre et zoom qui font tenir des points [lng, lat] dans un cadre de W x H pixels, marges déduites (tuiles de 512 px). */
export function vueMercator(coords, largeur, hauteur, marges, zoomMax) {
  const mx = (lng) => (lng + 180) / 360
  const my = (lat) => {
    const s = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180)
    return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)
  }
  const xs = coords.map((c) => mx(c[0]))
  const ys = coords.map((c) => my(c[1]))
  const x0 = Math.min(...xs), x1 = Math.max(...xs)
  const y0 = Math.min(...ys), y1 = Math.max(...ys)
  const W = Math.max(200, largeur - marges.left - marges.right)
  const H = Math.max(160, hauteur - marges.top - marges.bottom)
  const etendue = Math.min(W / Math.max(1e-9, (x1 - x0) * 512), H / Math.max(1e-9, (y1 - y0) * 512))
  const zoom = Math.min(zoomMax, Math.log2(etendue))
  const monde = 512 * 2 ** zoom
  const cx = (x0 + x1) / 2 + (marges.right - marges.left) / 2 / monde
  const cy = (y0 + y1) / 2 + (marges.bottom - marges.top) / 2 / monde
  return {
    center: [cx * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * cy))) * 180) / Math.PI],
    zoom,
  }
}

/* Le cœur d'un nuage de points : ceux qui restent à moins de trois fois la
 * distance médiane du point médian, jamais sous 1 km (les projets qui
 * couvrent toute la commune tombent au même point). Un seul projet placé
 * loin dézoomait tout le cadre ; il reste posé, hors du cadre de départ. Un
 * tri qui écarterait plus d'un quart des points est abandonné. */
export function coeurDesPoints(coords) {
  if (coords.length < 4) return coords
  const med = (v) => v.slice().sort((a, b) => a - b)[Math.floor(v.length / 2)]
  const cx = med(coords.map((c) => c[0]))
  const cy = med(coords.map((c) => c[1]))
  const d = coords.map((c) => Math.hypot((c[0] - cx) * Math.cos((cy * Math.PI) / 180), c[1] - cy))
  const limite = Math.max(med(d) * 3, 0.012)
  const coeur = coords.filter((_, i) => d[i] <= limite)
  return coeur.length >= Math.max(2, Math.ceil(coords.length * 0.75)) ? coeur : coords
}

/** La boîte [[ouest, sud], [est, nord]] de points [lng, lat]. */
export function boiteDe(coords) {
  return coords.reduce(
    (b, c) => [[Math.min(b[0][0], c[0]), Math.min(b[0][1], c[1])], [Math.max(b[1][0], c[0]), Math.max(b[1][1], c[1])]],
    [[Infinity, Infinity], [-Infinity, -Infinity]],
  )
}

/** Un petit disque géodésique autour d'un point, pour lever un faisceau au-dessus d'un projet ponctuel. */
export function disqueAutour(lng, lat, rayonM, cotes = 18) {
  const dLat = rayonM / 111320
  const dLng = dLat / Math.max(Math.cos((lat * Math.PI) / 180), 0.2)
  const anneau = []
  for (let i = 0; i <= cotes; i++) {
    const a = (i / cotes) * 2 * Math.PI
    anneau.push([lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)])
  }
  return { type: 'Polygon', coordinates: [anneau] }
}

/* Un arc de collecte : une courbe qui monte du lieu d'une source et retombe
 * sur sa cible (la mairie, ou la punaise du projet). Une ligne droite se
 * perdait dans les rues ; la courbe se lit comme un trajet. */
export function arc(depart, arrivee, pas = 32) {
  const [x0, y0] = depart
  const [x1, y1] = arrivee
  const dx = x1 - x0, dy = y1 - y0
  // Le sommet de la courbe s'écarte du segment, perpendiculairement
  const bombe = 0.28
  const cx = (x0 + x1) / 2 - dy * bombe
  const cy = (y0 + y1) / 2 + dx * bombe
  const points = []
  for (let i = 0; i <= pas; i++) {
    const t = i / pas
    const u = 1 - t
    points.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1])
  }
  return points
}

/* Le monde moins la commune : un polygone qui couvre tout, percé du contour.
 * MapLibre reconnaît un trou à son sens de parcours, contraire à celui de
 * l'anneau extérieur : chaque contour est remis dans ce sens. */
const aire = (anneau) => anneau.reduce((s, [x1, y1], i) => {
  const [x2, y2] = anneau[(i + 1) % anneau.length]
  return s + (x1 * y2 - x2 * y1)
}, 0)
export function horsDe(geometrie) {
  const monde = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]]
  const polygones = geometrie?.type === 'Polygon' ? [geometrie.coordinates] : geometrie?.type === 'MultiPolygon' ? geometrie.coordinates : []
  const trous = polygones.map((p) => p[0]).filter((a) => a?.length > 3).map((a) => (aire(a) > 0 ? [...a].reverse() : a))
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [monde, ...trous] }, properties: {} }
}
