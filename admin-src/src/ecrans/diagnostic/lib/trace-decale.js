/*
 * Des lignes décalées de part et d'autre d'un tracé, en mètres sur le terrain : ce qui dessine une rue à l'échelle sur
 * la carte (rue-sur-la-carte.js). Le tracé passe dans un repère local en mètres (est, nord) autour d'un point ; un
 * décalage positif va à droite dans le sens du tracé et peut changer le long du tracé (une rue qui s'élargit). Aux
 * sommets, le décalage suit la bissectrice des deux segments (un onglet), borné pour qu'un virage serré ne lance pas
 * une pointe. Sans carte ni navigateur : essayé en pur JS.
 */

const M_PAR_DEGRE = 40075016.686 / 360
// Un onglet ne s'allonge pas au-delà de trois fois le décalage (virage de plus de 140° environ).
const ONGLET_MAX = 3

/** Le tracé d'une séquence (ses morceaux, en degrés) en une seule ligne : bout à bout, ou le plus long s'ils ne se suivent pas. */
export function ligneDuTrace(trace) {
  const suite = trace.every((p, i) => i === 0 || Math.hypot(p[0][0] - trace[i - 1].at(-1)[0], p[0][1] - trace[i - 1].at(-1)[1]) < 1e-5)
  return suite ? trace.flatMap((p, i) => (i ? p.slice(1) : p)) : [...trace].sort((a, b) => b.length - a.length)[0]
}

/** Le repère local en mètres autour du point [lon0, lat0] : aller et retour entre degrés et mètres. */
export function repereLocal([lon0, lat0]) {
  const kx = M_PAR_DEGRE * Math.cos((lat0 * Math.PI) / 180), ky = M_PAR_DEGRE
  return { versMetres: ([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * ky], versDegres: ([x, y]) => [lon0 + x / kx, lat0 + y / ky] }
}

/** Un tracé en mètres, mesuré : ses points, l'abscisse de chacun, et la normale (à droite) de chaque segment et sommet. */
export function traceMesure(points) {
  const s = [0], normales = []
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0], dy = points[i][1] - points[i - 1][1], L = Math.hypot(dx, dy) || 1
    s.push(s[i - 1] + Math.hypot(dx, dy))
    normales.push([dy / L, -dx / L])
  }
  const onglets = points.map((_, i) => {
    const a = normales[Math.max(0, i - 1)], b = normales[Math.min(normales.length - 1, i)]
    const k = 1 + a[0] * b[0] + a[1] * b[1], m = [(a[0] + b[0]) / Math.max(k, 1e-9), (a[1] + b[1]) / Math.max(k, 1e-9)], l = Math.hypot(...m)
    return l > ONGLET_MAX ? [(m[0] * ONGLET_MAX) / l, (m[1] * ONGLET_MAX) / l] : m
  })
  return { points, s, longueur: s.at(-1), normales, onglets }
}

// Le point du tracé à l'abscisse x et sa normale : sur un sommet, son onglet ; ailleurs, celle du segment.
function enX(t, x) {
  const { points, s } = t
  let i = 0
  while (i < s.length - 2 && s[i + 1] < x) i++
  if (Math.abs(x - s[i]) < 1e-6) return { p: points[i], n: t.onglets[i] }
  if (Math.abs(x - s[i + 1]) < 1e-6) return { p: points[i + 1], n: t.onglets[i + 1] }
  const u = (x - s[i]) / (s[i + 1] - s[i] || 1)
  return { p: [points[i][0] + u * (points[i + 1][0] - points[i][0]), points[i][1] + u * (points[i + 1][1] - points[i][1])], n: t.normales[i] }
}

/** Les abscisses où suivre le tracé de a à b : ses bouts, les sommets entre eux, et celles de `plus` qui y tombent. */
export function abscisses(t, a, b, plus = []) {
  const xs = [a, ...t.s.filter((x) => x > a && x < b), ...plus.filter((x) => x > a && x < b), b].sort((p, q) => p - q)
  return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 1e-6)
}

/** Le point décalé de o mètres à l'abscisse x du tracé (au-delà de ses bouts, dans le prolongement du dernier segment). */
export function pointDecale(t, x, o) {
  const { p, n } = enX(t, x)
  return [p[0] + n[0] * o, p[1] + n[1] * o]
}

/** La ligne décalée de decalage(x) mètres, de l'abscisse a à b : une suite de points en mètres. */
export function decalee(t, a, b, decalage, plus = []) {
  return abscisses(t, a, b, plus).map((x) => pointDecale(t, x, decalage(x)))
}

/** La bande entre deux décalages, de a à b : un anneau fermé, en mètres. */
export function bande(t, a, b, d1, d2, plus = []) {
  const aller = decalee(t, a, b, d1, plus), retour = decalee(t, a, b, d2, plus).reverse()
  return [...aller, ...retour, aller[0]]
}

/** Le point du tracé le plus proche de p : son abscisse x, ce point, sa distance d, la direction du tracé et sa normale à droite. */
export function projeter(t, p) {
  let best = { x: 0, point: t.points[0], d: Infinity, dir: [1, 0], n: [0, -1] }
  for (let i = 1; i < t.points.length; i++) {
    const [ax, ay] = t.points[i - 1], [bx, by] = t.points[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy
    const u = L2 ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2)) : 0
    const d = Math.hypot(p[0] - ax - u * dx, p[1] - ay - u * dy), L = Math.sqrt(L2) || 1
    if (d < best.d) best = { x: t.s[i - 1] + u * L, point: [ax + u * dx, ay + u * dy], d, dir: [dx / L, dy / L], n: t.normales[i - 1] }
  }
  return best
}

/** Une valeur qui change par paliers reliés en ligne droite : paliers [[x, v], ...] dans l'ordre des x. */
export function parPaliers(paliers) {
  return (x) => {
    if (x <= paliers[0][0]) return paliers[0][1]
    for (let i = 1; i < paliers.length; i++) {
      const [x0, v0] = paliers[i - 1], [x1, v1] = paliers[i]
      if (x <= x1) return x1 - x0 < 1e-9 ? v1 : v0 + ((v1 - v0) * (x - x0)) / (x1 - x0)
    }
    return paliers.at(-1)[1]
  }
}

/** Les intervalles [a, b] privés des coupures (intervalles aussi) : ce qui reste, dans l'ordre. */
export function sansCoupures([a, b], coupures) {
  let restes = [[a, b]]
  for (const [c0, c1] of coupures) restes = restes.flatMap(([r0, r1]) => (c1 <= r0 || c0 >= r1 ? [[r0, r1]] : [[r0, Math.max(r0, c0)], [Math.min(r1, c1), r1]].filter(([u, v]) => v - u > 0.2)))
  return restes
}
