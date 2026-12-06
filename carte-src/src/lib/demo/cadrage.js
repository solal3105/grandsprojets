/* Les calculs de caméra et de distances de la scène, sans carte. Ils ne
 * dépendent pas de la position de la caméra au moment de l'appel, ce que
 * `fitBounds` ne sait pas faire pendant une plongée en globe (centre décalé à
 * Ambilly, zoom bien trop large à Angers).
 *
 * La scène donne à la carte la marge occupée par l'interface (`padding`) : le
 * centre de la caméra tombe au milieu de la zone libre, entre le bandeau et
 * l'établi. Les cadrages ne comptent donc que la taille de cette zone. */

const M_PAR_DEGRE = 111320
const rad = (deg) => (deg * Math.PI) / 180

/** Les mètres que couvre un pixel au zoom `zoom` (tuiles de 512 px), à la latitude `lat`. */
export const metresParPixel = (zoom, lat) => (78271.517 * Math.cos(rad(lat))) / 2 ** zoom

/** La distance en mètres entre deux points [lng, lat] (assez juste à l'échelle d'une commune). */
export function distanceM(a, b) {
  const kx = M_PAR_DEGRE * Math.cos(rad((a[1] + b[1]) / 2))
  return Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * M_PAR_DEGRE)
}

/** Le point à `metres` de `depuis` [lng, lat], dans la direction `angle` (radians, depuis l'est). */
export function deplacer(depuis, metres, angle) {
  const kx = M_PAR_DEGRE * Math.cos(rad(depuis[1]))
  return [depuis[0] + (metres * Math.cos(angle)) / kx, depuis[1] + (metres * Math.sin(angle)) / M_PAR_DEGRE]
}

/** Le zoom auquel `metres` occupent `pixels` à l'écran, à la latitude `lat`. */
export const zoomPour = (metres, pixels, lat) => Math.log2((78271.517 * Math.cos(rad(lat)) * pixels) / Math.max(1, metres))

/** Centre et zoom qui font tenir des points [lng, lat] dans une zone libre de `largeur` x `hauteur` pixels (tuiles de 512 px). */
export function vueMercator(coords, largeur, hauteur, zoomMax) {
  const mx = (lng) => (lng + 180) / 360
  const my = (lat) => {
    const s = Math.sin(rad(Math.max(-85, Math.min(85, lat))))
    return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)
  }
  const xs = coords.map((c) => mx(c[0]))
  const ys = coords.map((c) => my(c[1]))
  const x0 = Math.min(...xs), x1 = Math.max(...xs)
  const y0 = Math.min(...ys), y1 = Math.max(...ys)
  const W = Math.max(200, largeur)
  const H = Math.max(160, hauteur)
  const etendue = Math.min(W / Math.max(1e-9, (x1 - x0) * 512), H / Math.max(1e-9, (y1 - y0) * 512))
  const cy = (y0 + y1) / 2
  return {
    center: [((x0 + x1) / 2) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * cy))) * 180) / Math.PI],
    zoom: Math.min(zoomMax, Math.log2(etendue)),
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
  const d = coords.map((c) => Math.hypot((c[0] - cx) * Math.cos(rad(cy)), c[1] - cy))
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

/** Tous les sommets d'une géométrie GeoJSON, en [lng, lat]. */
export function sommets(geometrie) {
  const sortie = []
  const parcourir = (c) => {
    if (typeof c?.[0] === 'number') sortie.push(c)
    else if (Array.isArray(c)) c.forEach(parcourir)
  }
  parcourir(geometrie?.coordinates)
  return sortie
}

/* Une courbe d'accélération à la manière de CSS (`cubic-bezier`) : les vols
 * de la caméra partent sans à-coup et se posent lentement. */
export function courbe(x1, y1, x2, y2) {
  const bx = (t) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3
  const by = (t) => 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let bas = 0, haut = 1, t = x
    for (let i = 0; i < 22; i++) {
      t = (bas + haut) / 2
      if (bx(t) < x) bas = t
      else haut = t
    }
    return by(t)
  }
}

/* Le monde moins la commune : un polygone qui couvre tout, percé du contour.
 * La carte reconnaît un trou à son sens de parcours, contraire à celui de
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
