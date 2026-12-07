/* L'intensité d'une carte de chaleur, réglée sur la densité des points eux-mêmes : à chaque zoom, les endroits
 * les plus denses (le 95e centile des points comptés dans un rayon du noyau) atteignent le haut de l'échelle.
 * Réglée sur leur seul nombre, elle pâlissait quand les points s'étalaient sur toute une ville (banc B5, R8 : 1 500
 * accidents de piétons à Lyon en un voile presque blanc), et saturait quand peu de points se serraient. */

// Le rayon du noyau, en pixels, selon le zoom : le même pour le calcul et pour la couche.
export const RAYONS = [[11, 8], [14, 16], [17, 26]]
const ZOOMS = [10, 12, 14, 16]
// La densité visée aux endroits les plus denses, à peu près 0,85 de l'échelle : le noyau d'un point (une gaussienne
// de rayon r) pèse en tout 0,7 r², soit 0,7 d'une case de côté r, et une case de k points donne donc à peu près 0,7 k.
const VISEE = 0.85 / 0.7

const rayonA = (z) => {
  const i = RAYONS.findIndex(([zz]) => zz >= z)
  if (i <= 0) return RAYONS[i < 0 ? RAYONS.length - 1 : 0][1]
  const [[z0, r0], [z1, r1]] = [RAYONS[i - 1], RAYONS[i]]
  return r0 + ((r1 - r0) * (z - z0)) / (z1 - z0)
}

/**
 * L'expression `heatmap-intensity` d'une couche de points ([lon, lat]) : pour chaque zoom, les points se comptent
 * par case du rayon du noyau, et l'intensité ramène le 95e centile des cases occupées vers le haut de l'échelle.
 */
export function intensiteDeChaleur(points) {
  const pts = points.filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1]))
  if (!pts.length) return 1
  const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const mParDegre = 111320, cosLat = Math.cos((lat * Math.PI) / 180)
  const arrets = ZOOMS.flatMap((z) => {
    // Mètres par pixel de Mapbox (tuiles de 512) à cette latitude, puis le rayon du noyau en mètres.
    const r = rayonA(z) * (40075016 * cosLat) / (512 * 2 ** z)
    const cases = new Map()
    for (const [x, y] of pts) {
      const k = `${Math.floor((x * mParDegre * cosLat) / r)}:${Math.floor((y * mParDegre) / r)}`
      cases.set(k, (cases.get(k) || 0) + 1)
    }
    const comptes = [...cases.values()].sort((a, b) => a - b)
    const dense = comptes[Math.min(comptes.length - 1, Math.floor(0.95 * comptes.length))]
    return [z, Math.min(4, Math.max(0.002, VISEE / dense))]
  })
  return ['interpolate', ['linear'], ['zoom'], ...arrets]
}

/** L'expression `heatmap-radius` qui va avec. */
export const rayonDeChaleur = () => ['interpolate', ['linear'], ['zoom'], ...RAYONS.flat()]
