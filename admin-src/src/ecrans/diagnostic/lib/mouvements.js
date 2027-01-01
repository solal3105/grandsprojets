/**
 * Les mouvements de la caméra, demandés à l'assistant ou depuis la carte :
 * faire le tour de la réponse, survoler son trajet comme un drone, se
 * rapprocher. Un mouvement s'arrête dès que la personne touche la carte
 * (glisser, molette, doigt), quand un autre commence ou sur demande. Sans
 * animation voulue (prefers-reduced-motion), aucun ne se joue.
 */
import { sansAnimation } from '@/lib/carte/fond-pose.js'

const TOUR_MS = 36000
const INCLINAISON = 55
const GESTES = ['mousedown', 'touchstart', 'wheel']
const enCours = new WeakMap()

const distance = ([x1, y1], [x2, y2]) => {
  const k = Math.PI / 180
  return 6371000 * Math.hypot((x2 - x1) * k * Math.cos(((y1 + y2) / 2) * k), (y2 - y1) * k)
}
const cap = ([x1, y1], [x2, y2]) => {
  const k = Math.PI / 180, l = Math.cos(y2 * k)
  return (Math.atan2(Math.sin((x2 - x1) * k) * l, Math.cos(y1 * k) * Math.sin(y2 * k) - Math.sin(y1 * k) * l * Math.cos((x2 - x1) * k)) / k + 360) % 360
}
const ecart = (a, b) => ((b - a + 540) % 360) - 180
const doux = (k) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, k)))) / 2

/** Arrête le mouvement en cours sur cette carte. */
export const arreter = (map) => enCours.get(map)?.()

/** Le mouvement en cours sur cette carte : 'tour', 'survol' ou null. */
export const mouvementEnCours = (map) => enCours.get(map)?.nom || null

// Joue `pas(t)` à chaque image jusqu'à ce qu'il rende faux ; un geste de la personne l'interrompt.
function animer(map, nom, pas, fin) {
  arreter(map)
  let id = 0, fini = false, t0 = null
  const interrompre = (e) => { if (e.originalEvent) stop() }
  function stop() {
    if (fini) return
    fini = true
    cancelAnimationFrame(id)
    for (const g of GESTES) map.off(g, interrompre)
    enCours.delete(map)
    fin?.()
  }
  stop.nom = nom
  for (const g of GESTES) map.on(g, interrompre)
  enCours.set(map, stop)
  const image = (t) => {
    if (fini) return
    t0 ??= t
    if (pas(t - t0) === false) return stop()
    id = requestAnimationFrame(image)
  }
  id = requestAnimationFrame(image)
  return stop
}

/**
 * Un tour complet autour du centre de la carte, en 36 secondes. Une carte à
 * plat s'incline le temps du tour, puis revient à plat. Rend faux s'il ne se
 * joue pas.
 */
export function faireLeTour(map, { fin } = {}) {
  if (sansAnimation()) return false
  const depart = map.getBearing(), plate = map.getPitch() < 20, p0 = map.getPitch()
  animer(map, 'tour', (t) => {
    const k = t / TOUR_MS
    const pitch = plate ? p0 + (INCLINAISON - p0) * doux(Math.min(t, TOUR_MS - t) / 1500) : map.getPitch()
    map.jumpTo({ bearing: depart + 360 * Math.min(1, k), pitch })
    return k < 1
  }, fin)
  return true
}

/**
 * Le trajet à survoler dans une réponse : l'itinéraire en trafic (ses
 * tronçons mis bout à bout), sinon sa plus longue ligne. Null s'il n'y en a pas.
 */
export function cheminDe(r) {
  const longueur = (cs) => cs.slice(1).reduce((s, c, i) => s + distance(cs[i], c), 0)
  const chaines = []
  for (const f of r.ov.filter((x) => x.properties?.layer === 'trafic' && x.geometry?.type === 'LineString')) {
    const cs = f.geometry.coordinates, der = chaines.at(-1)?.at(-1)
    if (der && distance(der, cs[0]) < 1) chaines.at(-1).push(...cs.slice(1))
    else chaines.push([...cs])
  }
  if (!chaines.length) {
    for (const f of [...r.zones, ...r.ov]) {
      const g = f.geometry
      if (g?.type === 'LineString') chaines.push(g.coordinates)
      if (g?.type === 'MultiLineString') chaines.push(...g.coordinates)
    }
  }
  const meilleur = chaines.filter((c) => c.length > 1).sort((a, b) => longueur(b) - longueur(a))[0]
  return meilleur && longueur(meilleur) > 200 ? meilleur : null
}

/**
 * Survole `chemin` comme un drone : la caméra s'y pose, inclinée, puis le
 * suit en regardant devant elle, à peu près une seconde et demie par
 * kilomètre (entre 15 et 45 secondes). Rend faux s'il ne se joue pas.
 */
export function survoler(map, chemin, { fin } = {}) {
  if (sansAnimation() || !chemin || chemin.length < 2) return false
  const cumul = [0]
  for (let i = 1; i < chemin.length; i++) cumul.push(cumul[i - 1] + distance(chemin[i - 1], chemin[i]))
  const total = cumul.at(-1)
  const point = (d) => {
    const x = Math.min(total, Math.max(0, d))
    let i = cumul.findIndex((c) => c >= x)
    if (i <= 0) return chemin[0]
    const k = (x - cumul[i - 1]) / (cumul[i] - cumul[i - 1] || 1)
    return [chemin[i - 1][0] + (chemin[i][0] - chemin[i - 1][0]) * k, chemin[i - 1][1] + (chemin[i][1] - chemin[i - 1][1]) * k]
  }
  const devant = Math.max(250, total * 0.05)
  const zoom = total > 20000 ? 13.2 : total > 6000 ? 14.2 : 15.4
  const duree = Math.min(45000, Math.max(15000, (total / 1000) * 1500))
  const approche = 2200
  let bearing = cap(chemin[0], point(devant))
  const a = { center: map.getCenter().toArray(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }
  animer(map, 'survol', (t) => {
    // D'abord la caméra rejoint le départ, puis elle suit le trajet.
    if (t < approche) {
      const k = doux(t / approche)
      map.jumpTo({
        center: [a.center[0] + (chemin[0][0] - a.center[0]) * k, a.center[1] + (chemin[0][1] - a.center[1]) * k],
        zoom: a.zoom + (zoom - a.zoom) * k, pitch: a.pitch + (62 - a.pitch) * k, bearing: a.bearing + ecart(a.bearing, bearing) * k,
      })
      return true
    }
    const k = (t - approche) / duree, d = total * doux(k)
    const vise = cap(point(d), point(d + devant))
    bearing += ecart(bearing, vise) * 0.05
    map.jumpTo({ center: point(d), zoom, pitch: 62, bearing })
    return k < 1
  }, fin)
  return true
}

/** Rapproche (n positif) ou éloigne la carte de n crans. */
export function rapprocher(map, n) {
  if (!n) return
  map.easeTo({ zoom: Math.min(18, Math.max(3, map.getZoom() + n)), duration: sansAnimation() ? 0 : 700 })
}
