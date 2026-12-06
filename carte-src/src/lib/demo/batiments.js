/* Les bâtiments touchés par un projet, allumés dans la ville en volume.
 *
 * Le plan Standard de Mapbox expose ses bâtiments comme un ensemble
 * (« featureset » `buildings`) dont chaque bâtiment prend deux états,
 * `highlight` et `select`, chacun avec sa couleur réglée dans la
 * configuration du plan (colorBuildingHighlight, colorBuildingSelect) et un
 * peu de lumière propre : un bâtiment allumé luit encore à la nuit tombée.
 * Les bâtiments n'existent qu'au niveau de la rue (zoom 15 et plus) : un
 * projet s'allume quand la caméra y descend, d'une onde qui part de son
 * centre, chaque bâtiment passant par un éclat (`highlight`) avant de prendre
 * sa couleur (`select`).
 *
 * Qui allumer, sans carte (testé en pur JS) :
 * - une emprise jusqu'à deux hectares : les bâtiments dont le centre y tombe ;
 *   au-delà, c'est un quartier entier, que son emprise au sol dit mieux ;
 * - une adresse : le bâtiment qui la contient, sinon le plus proche à moins de
 *   quinze mètres (le point d'une adresse tombe souvent sur le trottoir) ;
 * - un tracé (piste, rue, ligne de tram) : aucun, la ligne au sol suffit. */
import { sommets } from './cadrage.js'

export const SURFACE_MAX_HA = 2
export const BATIMENTS_MAX = 120
export const ECART_ADRESSE_M = 15
// Les bâtiments du plan paraissent au zoom 15 et finissent leur fondu à 15,3
export const ZOOM_DES_BATIMENTS = 15.3

const M_PAR_DEGRE = 111320

// Des coordonnées locales en mètres autour d'une latitude
function projection(lat0) {
  const kx = M_PAR_DEGRE * Math.cos((lat0 * Math.PI) / 180)
  return ([lng, lat]) => [lng * kx, lat * M_PAR_DEGRE]
}

/** Les anneaux extérieurs d'un polygone ou d'un multipolygone, rien pour une autre géométrie. */
export function anneauxDe(g) {
  if (g?.type === 'Polygon') return g.coordinates[0] ? [g.coordinates[0]] : []
  if (g?.type === 'MultiPolygon') return g.coordinates.map((p) => p[0]).filter(Boolean)
  return []
}

const surface = (anneau, en) => {
  const p = anneau.map(en)
  let s = 0
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i]
    const [x2, y2] = p[(i + 1) % p.length]
    s += x1 * y2 - x2 * y1
  }
  return Math.abs(s) / 2
}

/** La surface d'une emprise en hectares (0 pour un point ou une ligne). */
export function aireHa(geometrie) {
  const anneaux = anneauxDe(geometrie)
  if (!anneaux.length) return 0
  const en = projection(anneaux[0][0][1])
  return anneaux.reduce((s, a) => s + surface(a, en), 0) / 10000
}

/** Le point [x, y] tombe-t-il dans l'anneau ? (lancer de rayon) */
export function contient(anneau, [x, y]) {
  let dedans = false
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i]
    const [xj, yj] = anneau[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans
  }
  return dedans
}

/** Le centre d'un anneau : la moyenne de ses sommets, sans le dernier qui répète le premier. */
export function centre(anneau) {
  const n = anneau.length > 1 && anneau[0][0] === anneau.at(-1)[0] && anneau[0][1] === anneau.at(-1)[1] ? anneau.length - 1 : anneau.length
  let x = 0, y = 0
  for (let i = 0; i < n; i++) { x += anneau[i][0]; y += anneau[i][1] }
  return [x / n, y / n]
}

// La distance en mètres d'un point au bord d'un anneau
function distanceAuBord(point, anneau, en) {
  const [px, py] = en(point)
  let min = Infinity
  for (let i = 0; i < anneau.length - 1; i++) {
    const [ax, ay] = en(anneau[i])
    const [bx, by] = en(anneau[i + 1])
    const dx = bx - ax, dy = by - ay
    const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0
    min = Math.min(min, Math.hypot(px - ax - t * dx, py - ay - t * dy))
  }
  return min
}

/**
 * Les bâtiments à allumer pour un projet, du plus proche de son centre au
 * plus lointain (l'onde part du centre).
 * @param {{ lng: number, lat: number, geometry?: object }} projet
 * @param {Array<{ id: string|number, geometry: object }>} batiments - ceux que la carte montre
 * @returns {Array<string|number>} leurs identifiants
 */
export function batimentsAAllumer(projet, batiments) {
  const g = projet.geometry
  const point = [projet.lng, projet.lat]
  const en = projection(projet.lat)
  const loin = (b) => {
    const [x, y] = en(centre(anneauxDe(b.geometry)[0]))
    const [cx, cy] = en(point)
    return Math.hypot(x - cx, y - cy)
  }
  const avecAnneau = batiments.filter((b) => anneauxDe(b.geometry).length)

  if (/Polygon/.test(g?.type || '')) {
    if (aireHa(g) > SURFACE_MAX_HA) return []
    const zone = anneauxDe(g)
    return avecAnneau
      .filter((b) => zone.some((a) => contient(a, centre(anneauxDe(b.geometry)[0]))))
      .sort((a, b) => loin(a) - loin(b))
      .slice(0, BATIMENTS_MAX)
      .map((b) => b.id)
  }
  if (g && g.type !== 'Point') return []

  const dessous = avecAnneau.find((b) => anneauxDe(b.geometry).some((a) => contient(a, point)))
  if (dessous) return [dessous.id]
  let proche = null
  let ecart = ECART_ADRESSE_M
  for (const b of avecAnneau) {
    const d = Math.min(...anneauxDe(b.geometry).map((a) => distanceAuBord(point, a, en)))
    if (d <= ecart) { ecart = d; proche = b }
  }
  return proche ? [proche.id] : []
}

/** La boîte [ouest, sud, est, nord] d'un projet, en degrés. */
export function boiteDuProjet(projet) {
  const pts = sommets(projet.geometry)
  if (!pts.length) pts.push([projet.lng, projet.lat])
  return [
    Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])),
    Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])),
  ]
}

const ENSEMBLE = { featuresetId: 'buildings', importId: 'basemap' }
// L'onde : un bâtiment de plus toutes les 45 ms, l'éclat dure 420 ms
const ONDE_MS = 45
const ONDE_MAX_MS = 1400
const ECLAT_MS = 420
// Le temps laissé aux tuiles pour arriver avant de regarder ce que la carte montre
const REGARD_MS = 450

/**
 * L'éclairage, posé sur une carte : `ajouter` inscrit un projet, que la
 * carte allume dès que la caméra le montre au niveau de la rue. Les
 * bâtiments restent allumés jusqu'à `vider`.
 */
export function creerEclairage(map, { sansAnimation = () => false } = {}) {
  const projets = []
  // Les bâtiments allumés, tels que la carte les a rendus : elle ne règle l'état que d'une entité qu'elle a donnée
  const allumes = new Map()
  const minuteurs = new Set()
  let attente = 0

  const plus = (ms, fn) => {
    const m = setTimeout(() => { minuteurs.delete(m); fn() }, ms)
    minuteurs.add(m)
  }
  const poser = (batiment, etat) => {
    try { map.setFeatureState(batiment, etat) } catch { /* plan absent */ }
  }

  function allumer(batiments) {
    batiments.forEach((b, i) => {
      allumes.set(b.id, b)
      if (sansAnimation()) { poser(b, { select: true }); return }
      const t = Math.min(i * ONDE_MS, ONDE_MAX_MS)
      plus(t, () => poser(b, { highlight: true }))
      plus(t + ECLAT_MS, () => poser(b, { highlight: false, select: true }))
    })
  }

  // La zone de l'écran où tombe un projet, un peu élargie
  function cadreEcran(p) {
    const [o, s, e, n] = p.boite
    const coins = [[o, s], [o, n], [e, s], [e, n]].map((c) => map.project(c))
    const marge = 40
    return [
      [Math.min(...coins.map((c) => c.x)) - marge, Math.min(...coins.map((c) => c.y)) - marge],
      [Math.max(...coins.map((c) => c.x)) + marge, Math.max(...coins.map((c) => c.y)) + marge],
    ]
  }

  function regarder() {
    attente = 0
    if (!projets.length || map.getZoom() < ZOOM_DES_BATIMENTS) return
    const conteneur = map.getContainer()
    const W = conteneur.clientWidth, H = conteneur.clientHeight
    const vue = map.getBounds()
    for (const p of projets) {
      const [o, s, e, n] = p.boite
      if (vue && (e < vue.getWest() || o > vue.getEast() || n < vue.getSouth() || s > vue.getNorth())) continue
      let cadre
      try { cadre = cadreEcran(p) } catch { continue }
      if (cadre[1][0] < 0 || cadre[1][1] < 0 || cadre[0][0] > W || cadre[0][1] > H) continue
      let vus
      try { vus = map.queryRenderedFeatures(cadre, { target: ENSEMBLE }) } catch { return }
      // Un bâtiment coupé par deux tuiles revient deux fois : sa première part suffit
      const parId = new Map()
      for (const f of vus) if (f.id != null && !parId.has(f.id)) parId.set(f.id, f)
      allumer(batimentsAAllumer(p, [...parId.values()]).filter((id) => !allumes.has(id)).map((id) => parId.get(id)))
    }
  }

  /* La scène respire à chaque image : l'événement `idle` ne vient jamais. On
   * regarde un peu après chaque mouvement et chaque arrivée de tuiles. */
  const planifier = () => {
    if (!attente && projets.length) attente = setTimeout(regarder, REGARD_MS)
  }
  map.on('moveend', planifier)
  map.on('sourcedata', planifier)

  return {
    ajouter(projet) {
      if (!Number.isFinite(projet?.lng) || !Number.isFinite(projet?.lat)) return
      projets.push({ ...projet, boite: boiteDuProjet(projet) })
      planifier()
    },

    regarder: planifier,

    vider() {
      for (const m of minuteurs) clearTimeout(m)
      minuteurs.clear()
      clearTimeout(attente)
      attente = 0
      for (const b of allumes.values()) poser(b, { highlight: false, select: false })
      allumes.clear()
      projets.length = 0
    },

    detruire() {
      this.vider()
      map.off('moveend', planifier)
      map.off('sourcedata', planifier)
    },
  }
}
