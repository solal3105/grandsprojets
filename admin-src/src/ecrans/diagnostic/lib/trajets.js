/**
 * Les trajets que l'assistant a calculés avec Mapbox, refaits dans la page.
 * Les conditions de Mapbox interdisent d'en garder le résultat (Product Terms
 * 2.10.1) : le moteur n'envoie que la recette de chaque calcul (service,
 * profil, points, durées, heure de départ), et la page refait la même requête
 * avec le jeton public de la carte. Le résultat ne vit que le temps de la
 * page, en mémoire. Une zone atteinte en N minutes reçoit son contour, un
 * trajet en voiture son tracé et le ralentissement de chacun de ses tronçons,
 * des temps de trajet leurs minutes, que la carte colorie.
 *
 * Tout ce qui en vient porte `mapbox: true` : un document (note, rapport) ne
 * l'imprime jamais (image-carte.js, sansMapbox).
 */

const API = 'https://api.mapbox.com'

// Ralentissement d'un tronçon par rapport à la nuit, en pour cent, aux seuils des niveaux de congestion de Mapbox :
// les mêmes que le moteur (mapbox.mjs), qui en a tiré les chiffres de la réponse.
export const NIVEAUX = [['bouche', 80], ['dense', 60], ['ralenti', 40], ['fluide', 0]]
export const niveauDe = (r) => (r == null ? 'inconnu' : NIVEAUX.find(([, seuil]) => r >= seuil)[0])

/**
 * Le ralentissement de chaque tronçon du trajet à l'heure voulue (`heure`) par
 * rapport au même trajet la nuit (`nuit`, qui suit le même chemin : voir
 * passagesDeNuit), comme le calcule le moteur. Un sommet du tracé se retrouve
 * dans celui de la nuit, en avançant : un tronçon de l'un peut y être coupé en
 * plusieurs (Mapbox découpe le tracé là où sa vitesse change). Un tronçon dont
 * la nuit ne passe pas par les deux bouts, ou pas sur la même longueur, reste
 * inconnu (null).
 */
export function ralentissements(heure, nuit) {
  const ou = new Map()
  nuit.coords.forEach((c, j) => { const k = `${c[0]},${c[1]}`; if (ou.has(k)) ou.get(k).push(j); else ou.set(k, [j]) })
  let dernier = -1
  const rang = heure.coords.map((c) => {
    const j = ou.get(`${c[0]},${c[1]}`)?.find((x) => x > dernier)
    if (j == null) return null
    dernier = j
    return j
  })
  return heure.distances.map((d, i) => {
    const t = heure.durees[i], a = rang[i], b = rang[i + 1]
    if (!(d > 0 && t > 0) || a == null || b == null) return null
    let d0 = 0, t0 = 0
    for (let j = a; j < b; j++) { d0 += nuit.distances[j] || 0; t0 += nuit.durees[j] || 0 }
    if (!(t0 > 0) || Math.abs(d0 - d) > Math.max(5, d * 0.02)) return null
    return Math.round(Math.min(100, Math.max(0, 100 * (1 - (d / t) / (d0 / t0)))))
  })
}

// Points de passage du trajet de nuit, entre le départ et l'arrivée : au-delà de huit coordonnées, Mapbox calcule ses
// durées autrement (un cinquième plus courtes sur un même chemin, mesuré le 6/12/2026), et la nuit ne se comparerait
// plus à l'heure voulue.
const PASSAGES = 6
const cap = ([x1, y1], [x2, y2]) => {
  const k = Math.PI / 180
  const y = Math.sin((x2 - x1) * k) * Math.cos(y2 * k), x = Math.cos(y1 * k) * Math.sin(y2 * k) - Math.sin(y1 * k) * Math.cos(y2 * k) * Math.cos((x2 - x1) * k)
  return Math.round((Math.atan2(y, x) / k + 360) % 360) % 360
}

/**
 * La requête de nuit qui suit le chemin du trajet à l'heure voulue (`heure`) :
 * sans trafic, Mapbox prendrait souvent un autre chemin (un autre pont, une
 * autre autoroute), dont les tronçons ne se compareraient plus à ceux du
 * trajet. Des sommets du tracé, à distance égale les uns des autres, en
 * deviennent des points de passage silencieux (sans étape), chacun avec son
 * sens de marche pour ne pas se poser sur l'autre chaussée. Les mêmes que le
 * moteur (mapbox.mjs). Rend les points et les paramètres à ajouter, ou null
 * pour un tracé trop court.
 */
export function passagesDeNuit(points, heure) {
  const cumul = [0]
  heure.distances.forEach((d, i) => cumul.push(cumul[i] + (d || 0)))
  const total = cumul.at(-1), rangs = []
  for (let k = 1; k <= PASSAGES; k++) {
    let i = cumul.findIndex((c) => c >= (total * k) / (PASSAGES + 1))
    while (i > 0 && i < heure.coords.length - 1 && !(heure.distances[i] > 0)) i++
    if (i >= 1 && i <= heure.coords.length - 2 && heure.distances[i] > 0 && i > (rangs.at(-1) ?? 0)) rangs.push(i)
  }
  if (!rangs.length) return null
  return {
    points: [points[0], ...rangs.map((i) => heure.coords[i]), points.at(-1)],
    params: {
      waypoints: `0;${rangs.length + 1}`,
      bearings: ['', ...rangs.map((i) => `${cap(heure.coords[i], heure.coords[i + 1])},45`), ''].join(';'),
      radiuses: ['unlimited', ...rangs.map(() => '15'), 'unlimited'].join(';'),
    },
  }
}

/** Les tronçons qui se suivent au même niveau, réunis en une ligne chacun. */
export function tronconsParNiveau(coords, ral) {
  const out = []
  let cur = null
  ral.forEach((r, i) => {
    const niveau = niveauDe(r)
    if (!cur || cur.niveau !== niveau) { cur = { niveau, coords: [coords[i]] }; out.push(cur) }
    cur.coords.push(coords[i + 1])
  })
  return out
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

/** Le jour de la semaine et l'heure d'un départ AAAA-MM-JJThh:mm, en mots (« mardi à 8 h »), comme le moteur les écrit. */
export function momentDe(depart) {
  const d = new Date(`${depart.slice(0, 10)}T12:00:00Z`), [h, mi] = depart.slice(11, 16).split(':').map(Number)
  return `${JOURS[d.getUTCDay()]} à ${h} h${mi ? ` ${String(mi).padStart(2, '0')}` : ''}`
}

/**
 * Un départ passé (une conversation rouverte des jours plus tard) se reporte de
 * semaine en semaine, jusqu'à demain au moins : le trafic habituel est celui du
 * même jour de la semaine à la même heure. Un départ à venir ne change pas.
 */
export function departAVenir(depart, maintenant = new Date()) {
  if (!depart) return null
  const aujourdhui = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(maintenant)
  let jour = depart.slice(0, 10)
  while (jour <= aujourdhui) jour = new Date(Date.parse(`${jour}T12:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10)
  return `${jour}${depart.slice(10)}`
}

const coords = (points) => points.map(([lon, lat]) => `${lon},${lat}`).join(';')

/**
 * Les requêtes à Mapbox, faites une fois par page : une même recette relue (la
 * réponse relue en entier, la conversation rouverte) reprend son résultat.
 * `jeton()` : le jeton public des cartes de la page ; `fetch` se remplace dans
 * les essais.
 */
export function creerTrajets({ jeton, fetch: f = (...a) => globalThis.fetch(...a) }) {
  const memoire = new Map()
  function demander(chemin, params) {
    const url = `${API}${chemin}?${new URLSearchParams({ ...params, access_token: jeton() || '' })}`
    if (!memoire.has(url)) {
      memoire.set(url, f(url).then(async (res) => {
        const corps = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(corps.message || `Mapbox a répondu ${res.status}`)
        return corps
      }).catch((e) => { memoire.delete(url); throw e }))
    }
    return memoire.get(url)
  }

  /** Le contour atteint en `contour` minutes : un Polygon ou un MultiPolygon. */
  async function isochrone(c) {
    const depart = c.profil === 'driving-traffic' ? departAVenir(c.depart) : null
    const j = await demander(`/isochrone/v1/mapbox/${c.profil}/${coords(c.points)}`, {
      contours_minutes: c.minutes.join(','), polygons: 'true', denoise: '1',
      ...(c.lissage != null ? { generalize: String(c.lissage) } : {}), ...(depart ? { depart_at: depart } : {}),
    })
    const f = (j.features || []).find((x) => Number(x.properties?.contour) === c.contour && x.geometry)
    if (!f) throw new Error('Mapbox ne rend aucun contour pour cette durée.')
    return f.geometry
  }

  /**
   * Un trajet en voiture : son tracé, sa durée et, par tronçon, sa longueur et
   * sa durée. `suivre` : un trajet déjà calculé dont il prend le chemin.
   */
  async function itineraire(points, profil, depart, suivre = null) {
    const chemin = suivre && passagesDeNuit(points, suivre)
    const j = await demander(`/directions/v5/mapbox/${profil}/${coords(chemin ? chemin.points : points)}`, {
      geometries: 'geojson', overview: 'full', steps: 'false', alternatives: 'false', annotations: 'duration,distance', ...(depart ? { depart_at: depart } : {}),
      ...(chemin ? chemin.params : {}),
    })
    const route = j.routes?.[0]
    if (!route) throw new Error('Mapbox ne trouve plus ce trajet.')
    const an = (k) => route.legs.flatMap((l) => l.annotation?.[k] || [])
    return { coords: route.geometry.coordinates, duree: route.duration, distances: an('distance'), durees: an('duration') }
  }

  /**
   * Le trajet d'une zone en voiture : son tracé et, quand la recette donne une
   * heure de nuit de référence, ses tronçons par niveau de ralentissement. La
   * nuit se calcule sur le chemin du trajet à l'heure voulue, donc après lui.
   */
  async function trajet(c) {
    const depart = departAVenir(c.depart)
    const heure = await itineraire(c.points, c.profil, depart)
    if (!c.reference || !depart) return { coords: heure.coords, troncons: null }
    const nuit = await itineraire(c.points, c.profil, `${depart.slice(0, 11)}${c.reference}`, heure)
    return { coords: heure.coords, troncons: tronconsParNiveau(heure.coords, ralentissements(heure, nuit)) }
  }

  /** Les durées, en secondes, des paires d'un tableau de temps de trajet : Map `${i}|${j}` → secondes ou null. */
  async function durees(c) {
    const out = new Map()
    if (c.service === 'itineraires') {
      const depart = departAVenir(c.depart)
      const rs = await Promise.all(c.paires.map(([i, j]) => itineraire([c.points[i], c.points[j]], c.profil, depart)))
      rs.forEach((r, k) => out.set(`${c.paires[k][0]}|${c.paires[k][1]}`, r.duree))
      return out
    }
    // « Le plus proche » ne compare que les paires que le moteur a retenues : une requête réunie en calcule d'autres.
    const retenues = c.paires && new Set(c.paires.map(([i, j]) => `${i}|${j}`))
    await Promise.all(c.requetes.map(async (q) => {
      const ids = [...q.sources, ...q.destinations]
      const j = await demander(`/directions-matrix/v1/mapbox/${c.profil}/${coords(ids.map((k) => c.points[k]))}`, {
        sources: q.sources.map((_, a) => a).join(';'), destinations: q.destinations.map((_, b) => q.sources.length + b).join(';'), annotations: 'duration,distance',
      })
      q.sources.forEach((i, a) => q.destinations.forEach((jd, b) => { if (!retenues || retenues.has(`${i}|${jd}`)) out.set(`${i}|${jd}`, j.durations?.[a]?.[b] ?? null) }))
    }))
    return out
  }

  return { isochrone, trajet, durees }
}

const minutes = (s) => (s == null ? null : s < 600 ? Math.round(s / 6) / 10 : Math.round(s / 60))
/** Des minutes écrites comme dans la réponse : « 12 min », « 4,5 min », et « moins d'1 min » plutôt que « 0,4 min ». */
export const enMinutes = (m) => (m < 1 ? 'moins d\'1 min' : `${String(m).replace('.', ',')} min`)

/**
 * Les minutes de chaque lieu d'une couche de temps de trajet : un départ prend
 * son trajet le plus court (lecture « departs »), une arrivée le trajet depuis
 * le départ (lecture « arrivees »). Rend les objets à poser sur la carte : les
 * lieux coloriés avec leurs minutes, une étiquette au point de calcul de
 * chacun, et l'échelle { min, max }. Avec la durée que la personne a dite
 * (seuil_minutes) et le côté dont parle la réponse (retenus : en_deca ou
 * au_dela), l'échelle et les étiquettes vont aux lieux de ce côté, et les autres
 * sont marqués (hors) : la carte les montre en retrait (office de tourisme de
 * Nuits-Saint-Georges, 09/12/2026 : les monuments à 15 min à vélo se perdaient
 * parmi tous ceux du territoire, jusqu'à 110 min ; Is-sur-Tille : les villages à
 * plus de 15 min de la gare sont ceux qu'on regarde).
 */
export function tempsDesLieux(features, c, dureesParPaire) {
  // Les départs (`i`) et les arrivées (`j`) portent leur rang dans les points du calcul.
  const rang = (f) => (f.properties.role === 'arrivee' ? f.properties.j : f.properties.i)
  const parLieu = new Map()
  for (const [cle, s] of dureesParPaire) {
    if (s == null) continue
    const [i, j] = cle.split('|').map(Number)
    const k = c.lecture === 'arrivees' ? j : i
    if (!parLieu.has(k) || parLieu.get(k) > s) parLieu.set(k, s)
  }
  const colorie = c.lecture === 'arrivees' ? 'arrivee' : c.lecture === 'departs' ? 'depart' : null
  const temps = (f) => (f.properties.role === colorie ? minutes(parLieu.get(rang(f))) : null)
  // Le seuil ne trie que si des lieux sont du côté retenu : aucun, l'échelle les reprend tous.
  const retenu = (m) => (c.retenus === 'au_dela' ? m > c.seuil_minutes : m <= c.seuil_minutes)
  const seuil = c.seuil_minutes > 0 && ['en_deca', 'au_dela'].includes(c.retenus) && features.some((f) => temps(f) != null && retenu(temps(f))) ? c.seuil_minutes : null
  const lieux = features.map((f) => {
    const m = temps(f)
    return { ...f, properties: { ...f.properties, mapbox: true, ...(m != null ? { minutes: m } : {}), ...(seuil && m != null && !retenu(m) ? { hors: true } : {}), ...(f.properties.role !== colorie ? { etiquette: f.properties.text } : {}) } }
  })
  // Le temps s'écrit au point d'où il a été calculé (le centre des habitants d'un quartier, pas le milieu de son contour).
  const dansLEchelle = lieux.filter((f) => f.properties.minutes != null && !f.properties.hors)
  const etiquettes = dansLEchelle.map((f) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: c.points[rang(f)] }, properties: { layer: 'temps_trajet_label', mapbox: true, text: f.properties.text, etiquette: enMinutes(f.properties.minutes) },
  }))
  const ms = dansLEchelle.map((f) => f.properties.minutes), hors = lieux.filter((f) => f.properties.hors).length
  return { lieux, etiquettes, echelle: ms.length ? { min: Math.min(...ms), max: Math.max(...ms), ...(hors ? { seuil, hors, retenus: c.retenus } : {}) } : null }
}

// Ce que donne un calcul : le tracé d'une zone (et les tronçons d'un trajet en voiture), ou les minutes des lieux d'une couche.
async function resultat(c, trajets) {
  const k = c.calcul
  if (!c.zone) return tempsDesLieux(c.couche, k, await trajets.durees(k))
  if (k.service === 'isochrone') return { geometry: await trajets.isochrone(k) }
  const t = await trajets.trajet(k)
  return { geometry: { type: 'LineString', coordinates: t.coords }, troncons: t.troncons }
}

// Pose le résultat d'un calcul dans la réponse, à la place de ce qui l'attendait.
function poser(r, c, res) {
  if (!c.zone) {
    const attendus = new Set(c.couche)
    r.ov = [...r.ov.filter((f) => !attendus.has(f)), ...res.lieux, ...res.etiquettes]
    r.echelleTemps = res.echelle
    return
  }
  c.zone.geometry = res.geometry
  if (!res.troncons) return
  // Le trajet se dessine en couleurs de trafic : la zone garde sa marge, sans son trait violet.
  c.zone.properties.couverte = true
  const moment = momentDe(c.calcul.depart)
  r.labels.trafic = `Trafic habituel du ${moment} sur l'itinéraire`
  r.ov.push(...res.troncons.map((t) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: t.coords }, properties: { layer: 'trafic', niveau: t.niveau, moment, mapbox: true } })))
}

/**
 * Refait les calculs de la réponse `r` qui ne l'ont pas encore été, et pose
 * chaque résultat à sa place : le contour d'une zone atteinte en N minutes, le
 * tracé d'un trajet en voiture et ses tronçons par niveau de trafic, les
 * minutes des lieux d'un tableau de temps. `change()` suit chaque résultat
 * posé, pour que la carte se redessine ; `change(service)` un calcul manqué,
 * compté dans r.trajetsManques : la carte le dit.
 */
export function refaireLesTrajets(r, trajets, change) {
  // Une réponse relue en entier repart d'une autre liste : un résultat arrivé pour l'ancienne est écarté.
  const calculs = r.calculs
  const valable = (c) => r.calculs === calculs && !c.remplace && (!c.zone || r.zones.includes(c.zone))
  for (const c of calculs) {
    if (c.lance) continue
    c.lance = true
    resultat(c, trajets).then((res) => {
      if (!valable(c)) return
      poser(r, c, res)
      r.trajetsFaits++
      change()
    }, (err) => {
      if (!valable(c)) return
      console.warn('[diagnostic] calcul de Mapbox', c.calcul.service, err?.message || err)
      // Une zone sans tracé ne se légende pas.
      if (c.zone) c.zone.properties.manque = true
      r.trajetsManques++
      change(c.calcul.service)
    })
  }
}
