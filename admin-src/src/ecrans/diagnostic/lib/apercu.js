/**
 * L'aperçu des données du territoire, que la carte d'accueil dessine : une
 * version allégée de chaque couche (GET /api/diagnostic/apercu), coordonnées
 * entières comptées depuis le centre, chaque sommet d'une ligne donné par son
 * écart au précédent. Chaque objet porte son rang d'apparition `o` (0 à 1),
 * pour que la carte le montre au rythme où le moteur lit sa couche.
 */
import { PALETTE, VIOLET, couleurDeCle, voisines } from './carte.js'

/** L'aperçu décodé : { couches: { cle: { n, g: 'points' | 'lignes', f, w } }, voies }, ou null. */
export function decoderApercu(a) {
  if (!a || a.v !== 2) return null
  const [cx, cy] = a.centre, q = a.q || 1e5
  const ligne = (d) => {
    const out = []
    let x = 0, y = 0
    for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; out.push([cx + x / q, cy + y / q]) }
    return out
  }
  const couches = {}
  for (const [k, c] of Object.entries(a.couches || {})) {
    if (c.g === 'points') {
      const f = []
      for (let i = 0; i < c.f.length; i += 2) f.push([cx + c.f[i] / q, cy + c.f[i + 1] / q])
      couches[k] = { n: c.n, g: 'points', f }
    } else couches[k] = { n: c.n, g: 'lignes', f: c.f.map(ligne), w: c.w || null }
  }
  return { ville: a.ville, centre: a.centre, couches, voies: a.voies ? { n: a.voies.n, f: a.voies.f.map(ligne) } : null }
}

/** Ordre de dessin : les lignes sous les points, les couches les plus fournies sous les autres. */
export function clesApercu(ap) {
  const rang = (k) => (ap.couches[k].g === 'points' ? 1 : 0)
  return Object.keys(ap?.couches || {}).filter((k) => ap.couches[k].f.length)
    .sort((a, b) => rang(a) - rang(b) || ap.couches[b].f.length - ap.couches[a].f.length)
}

/** Couleur de chaque couche : celle des cartes de réponse, sans deux teintes voisines ni le violet de la zone. */
export function couleursApercu(cles) {
  const prises = [VIOLET], out = {}
  for (const k of cles) {
    let c = couleurDeCle(k)
    if (prises.some((u) => voisines(u, c))) c = PALETTE.find((p) => !prises.some((u) => voisines(u, p))) || c
    out[k] = c
    prises.push(c)
  }
  return out
}

/** Les objets d'une couche en GeoJSON, chacun avec son rang d'apparition `o` (et son volume `w` pour une ligne). */
export function objetsApercu(c) {
  const n = c.f.length
  return {
    type: 'FeatureCollection',
    features: c.f.map((coords, i) => ({
      type: 'Feature',
      geometry: { type: c.g === 'points' ? 'Point' : 'LineString', coordinates: coords },
      properties: { o: i / n, ...(c.w ? { w: c.w[i] } : {}) },
    })),
  }
}
