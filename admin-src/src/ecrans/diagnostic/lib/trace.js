/**
 * Le tracé d'une zone sur la carte, sans MapLibre : un contour sommet par
 * sommet, fermé sur le premier point ou d'un double-clic, ou un cercle posé
 * par son centre puis son rayon. Distances en mètres par projection locale,
 * exactes à quelques mètres près à l'échelle d'une ville.
 */

export const distance = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 110540)

/** L'anneau d'un cercle : 64 points autour du centre, le rayon en mètres. */
export function anneau([lon, lat], rayon) {
  const out = []
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * 2 * Math.PI
    out.push([lon + (rayon * Math.cos(a)) / (111320 * Math.cos((lat * Math.PI) / 180)), lat + (rayon * Math.sin(a)) / 110540])
  }
  return out
}

/** « 800 m », « 1,5 km » */
export const longueur = (m) => (m >= 1000 ? `${String(Math.round(m / 100) / 10).replace('.', ',')} km` : `${Math.round(m)} m`)

/** Un tracé vide, dans un mode : 'contour' ou 'cercle'. */
export const nouveauTrace = (mode) => ({ mode, sommets: [], centre: null })

/**
 * Un clic sur la carte pendant le tracé. `proche(a, b)` dit si deux points
 * sont à moins de quelques pixels l'un de l'autre à l'écran. Rend la zone
 * finie { geometry, label } quand le clic la ferme, sinon null.
 */
export function cliquer(trace, point, proche) {
  if (trace.mode === 'contour') {
    if (trace.sommets.length >= 3 && proche(trace.sommets[0], point)) return fermer(trace)
    trace.sommets.push(point)
    return null
  }
  if (!trace.centre) { trace.centre = point; return null }
  const rayon = Math.max(50, Math.round(distance(trace.centre, point) / 10) * 10)
  return { geometry: { type: 'Polygon', coordinates: [anneau(trace.centre, rayon)] }, label: `Cercle de ${longueur(rayon)} de rayon` }
}

/** Ferme un contour d'au moins trois sommets (un double-clic pose deux fois le même point : les doublons sont retirés). */
export function fermer(trace) {
  const s = trace.sommets.filter((p, i, a) => i === 0 || distance(p, a[i - 1]) > 1)
  if (trace.mode !== 'contour' || s.length < 3) return null
  return { geometry: { type: 'Polygon', coordinates: [[...s, s[0]]] }, label: 'Zone tracée sur la carte' }
}

/** Ce que la carte montre pendant le tracé, le pointeur en `curseur`. */
export function apercuDuTrace(trace, curseur) {
  const point = (p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties: {} })
  if (trace.mode === 'contour') {
    const ligne = curseur ? [...trace.sommets, curseur] : trace.sommets
    return [...(ligne.length > 1 ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: ligne }, properties: {} }] : []), ...trace.sommets.map(point)]
  }
  if (!trace.centre) return []
  const rayon = curseur ? distance(trace.centre, curseur) : 20
  return [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [anneau(trace.centre, Math.max(rayon, 20))] }, properties: {} }, point(trace.centre)]
}

/** La consigne affichée pendant le tracé. */
export function consigne(trace) {
  if (trace.mode === 'contour') return trace.sommets.length < 3 ? 'Cliquez sur la carte pour poser les sommets de la zone.' : 'Cliquez sur le premier point, ou double-cliquez, pour fermer la zone.'
  return trace.centre ? 'Cliquez pour fixer le rayon du cercle.' : 'Cliquez au centre du cercle.'
}
