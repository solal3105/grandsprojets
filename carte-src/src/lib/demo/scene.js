/* La scène de l'écran de génération : la carte est le spectacle.
 *
 * - L'accueil : la France sur le globe tourne lentement, avec les communes qui
 *   ont déjà leur carte allumées dessus.
 * - La plongée : un seul vol, doux, du globe jusqu'à la mairie, au niveau de
 *   la rue. Le contour de la commune se dessine au passage ; la caméra se pose
 *   dans la vraie ville en volume (bâtiments, arbres, monuments du plan).
 * - L'attente, pendant la lecture des sources et l'analyse : la caméra tourne
 *   autour de la mairie, le sonar court dans les rues, les arcs de collecte
 *   passent au-dessus des toits, et la ville vit des journées de vingt-quatre
 *   heures (lumiere.js) traversées d'averses et de neige (meteo.js).
 * - La localisation : la lumière revient à celle du thème, la caméra remonte
 *   au-dessus de la commune et chaque projet se pose (punaise, emprise ou
 *   tracé au sol) ; ses bâtiments sont inscrits pour s'allumer (batiments.js).
 * - La visite, pendant les illustrations et la rédaction : la caméra descend
 *   sur les projets un à un, au niveau de la rue, où leurs bâtiments
 *   s'allument (visite.js).
 * - La fin : la vue d'ensemble, à côté du panneau de fin.
 *
 * Le fond est celui de la carte publique (basemaps_v2, clair ou sombre) : le
 * plan Mapbox porte le globe, le ciel, le relief et les bâtiments en volume.
 * Tout ce que la scène pose porte le préfixe « op- » : changer de thème garde
 * la scène telle quelle (changerFond). La carte reçoit en marge la place que
 * prend l'interface (`padding`) : le centre de la caméra tombe au milieu de la
 * zone libre, entre le bandeau et l'établi. */
import { dessinerLigne } from '@admin/carte/animer.js'
import { pickBasemap } from '@admin/carte/fonds.js'
import { changerFond, nouvelleCarte } from '@admin/carte/nouvelle.js'
import { AU_SOL, poserCouche, poserSource } from '@admin/carte/outils.js'
import { lireFonds } from '@/lib/donnees/espace.js'
import { anneauxDe, creerEclairage } from './batiments.js'
import { coeurDesPoints, courbe, deplacer, distanceM, horsDe, metresParPixel, vueMercator } from './cadrage.js'
import { creerHorloge, heureDuTheme } from './lumiere.js'
import { creerMeteo } from './meteo.js'
import { creerReperes } from './scene-reperes.js'
import { creerSignaux } from './signaux.js'
import { cadrageDeVisite, ordreDeVisite } from './visite.js'

// Le globe vu de haut, la France au centre, puis plus près et incliné : la caméra va de l'un à l'autre
const FRANCE_A = { center: [2.4, 46.2], zoom: 4.3, pitch: 8, bearing: 0 }
const FRANCE_B = { center: [3.2, 45.6], zoom: 5, pitch: 38, bearing: -8 }
const SANS_MARGE = { top: 0, bottom: 0, left: 0, right: 0 }

/* Le niveau de la rue : les bâtiments du plan n'existent qu'à partir du zoom
 * 15. Sur un téléphone, la zone libre est étroite : la caméra prend un peu
 * plus de hauteur. */
const RUE = { zoom: 16.1, zoomEtroit: 15.7, pitch: 62, bearing: -24 }
const PLONGEE_MS = 8200
// Une vue d'ensemble reste sous le zoom des bâtiments : à mi-fondu, ils paraissent cassés
const ZOOM_ENSEMBLE_MAX = 14.8
// L'attente tourne autour de la mairie (un tour en trois minutes), la visite plus lentement
const ORBITE_DEG_S = 2
const VISITE_DEG_S = 1.6
const VOL_MS = 2800
const SEJOUR_MS = 4600
// Une visite de moins de quatre étapes ne fait qu'un tour, puis rend la vue d'ensemble
const ETAPES_POUR_BOUCLER = 4
// L'opacité du voile posé hors de la commune
const VOILE = 0.62
/* Vu du ciel, les noms des pays et des régions brouillaient la promesse :
 * le globe reste muet, les noms reviennent en descendant sur la commune.
 * Commerces et arrêts restent cachés : la scène est aux projets. */
const ZOOM_DES_NOMS = 7
const SANS_BRUIT = { showPointOfInterestLabels: false, showTransitLabels: false }
// Le contour de la commune se dessine quand la plongée passe à son échelle, la mairie paraît plus bas
const ZOOM_DU_CONTOUR = 9.5
const ZOOM_DE_LA_MAIRIE = 13
/* Une couleur par nature de source : deux ou trois arcs de couleurs
 * différentes qui convergent sur la même punaise, c'est le recoupement
 * rendu visible */
export const COULEURS_SOURCES = { mairie: '#2dd4bf', marche: '#f59e0b', presse: '#a78bfa', document: '#60a5fa' }

// La plongée part sans à-coup et se pose très lentement ; les autres vols aussi, un peu moins
const PLONGEE = courbe(0.42, 0, 0.1, 1)
const DOUX = courbe(0.45, 0, 0.2, 1)

/** La couleur d'une variable CSS en #rrggbb, que la carte sait lire (la charte écrit en oklch). */
export function couleurDeLaCharte(variable) {
  const valeur = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  const toile = document.createElement('canvas')
  toile.width = toile.height = 1
  const ctx = toile.getContext('2d')
  ctx.fillStyle = valeur || '#000'
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

const composantes = (couleur) => {
  const m = /^#([0-9a-f]{6})$/i.exec(couleur || '')
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

/** Le mélange de deux couleurs #rrggbb : `k` de 0 (la première) à 1 (la seconde). */
export function melanger(a, b, k) {
  const x = composantes(a), y = composantes(b)
  if (!x || !y) return a
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`
}

/** Une couleur #rrggbb éclaircie vers le blanc (`blanc` de 0 à 1). */
export const eclaircir = (couleur, blanc) => melanger(couleur, '#ffffff', blanc)

// La couleur des voiles (la campagne, les bords de la page) quand la nuit est tombée sur la scène
export const VOILE_DE_NUIT = '#0b1020'

export function webglDisponible() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

// Le zoom qui montre la commune entière, selon sa taille
const zoomDeCommune = (population) => (population > 100000 ? 12.4 : population > 20000 ? 13.2 : population > 5000 ? 13.8 : 14.4)
const cleDe = (p) => `${Number(p.lng).toFixed(6)},${Number(p.lat).toFixed(6)}`

/* `surClarte` reçoit ce qu'il reste du jour sur la scène, de 0 (la nuit) à 1,
 * puis `null` quand la lumière est rendue au thème : la page y accorde ses voiles. */
export async function creerScene(conteneur, { theme: themeDeDepart, sansAnimation, surClarte = () => {} }) {
  let theme = themeDeDepart
  const accentParDefaut = () => couleurDeLaCharte('--mod-carte')
  let accent = accentParDefaut()
  let zone = { top: 140, bottom: 260, left: 80, right: 80 }
  const doux = () => !sansAnimation()

  /* Le fond du thème, sans le bruit du plan, avec ou sans les noms des lieux.
   * Les bâtiments en volume sont toujours là, et ceux d'un projet s'allument
   * à la couleur de la commune : un éclat presque blanc, puis leur teinte. */
  const decor = () => ({ ...SANS_BRUIT, show3dObjects: true, colorBuildingSelect: eclaircir(accent, 0.35), colorBuildingHighlight: eclaircir(accent, 0.8) })
  const fondDuTheme = async (t, noms) => {
    const fond = pickBasemap(await lireFonds(), { theme: t })
    return { ...fond, config: { ...fond.config, ...decor(), showPlaceLabels: noms } }
  }

  const map = nouvelleCarte(conteneur, await fondDuTheme(theme, false), { navigation: false, ...FRANCE_A, projection: 'globe', interactive: false })
  const reperes = creerReperes(map)
  const signaux = creerSignaux(map, { sansAnimation })
  const eclairage = creerEclairage(map, { sansAnimation })
  const horloge = creerHorloge(map, { surClarte: (c) => { voiler(c); surClarte(c) } })
  const meteo = creerMeteo(map, { surCouvert: (k) => horloge.couvrir(k) })

  /* Le registre de la génération en cours */
  let mode = 'repos' // repos | accueil | plongee | attente | localisation | visite | survol | ensemble
  let minuteurAccueil = 0
  let bascule = false
  let projets = []
  let origine = null // la mairie, [lng, lat]
  let population = 0
  let jeton = 0
  // Le survol en cours : sa fin ne regarde que lui, pas les vols de caméra qu'il lance
  let survols = 0
  let compteur = 0
  let communes = []
  let arreterContour = () => {}
  let stylePret = false
  let recadrageEnAttente = false
  // L'orbite de l'attente : son centre glisse vers la position la plus juste de la mairie
  const orbite = { centre: null, cible: null }
  // Pendant une étape de la visite, la caméra tourne lentement autour du projet
  let sejour = false
  let etapesVues = 0
  let paddingPose = SANS_MARGE
  const minuteurs = new Set()
  const plus = (ms, fn) => {
    const m = setTimeout(() => { minuteurs.delete(m); fn() }, ms)
    minuteurs.add(m)
  }

  /* Le décor du fond : le voile à la couleur du thème, les communes. Posé au
   * premier style, puis à chaque thème (la configuration du plan porte déjà
   * les bâtiments et leurs couleurs). */
  let fondDuVoile = couleurDeLaCharte('--background')
  let clarte = null
  function poserDecor() {
    stylePret = true
    fondDuVoile = couleurDeLaCharte('--background')
    voiler(clarte)
    poserCommunes()
  }
  map.once('style.load', poserDecor)

  /* Le sonar prend la couleur de la commune, éclaircie quand la nuit tombe :
   * un bleu profond ne se lirait plus sur les rues sombres */
  const teinteDuSonar = () => (clarte == null ? accent : melanger(accent, '#ffffff', (1 - clarte) * 0.55))

  // Le voile hors de la commune suit la lumière : la nuit, il ne blanchit pas la campagne
  function voiler(c) {
    clarte = c
    signaux.teinter(teinteDuSonar())
    try {
      if (!map.getLayer('op-voile')) return
      map.setPaintProperty('op-voile', 'fill-color', c == null ? fondDuVoile : melanger(VOILE_DE_NUIT, fondDuVoile, Math.max(0, Math.min(1, c))))
    } catch { /* sans voile */ }
  }

  // `fn` une fois que la caméra est descendue au zoom `z` (tout de suite si elle y est)
  function quandZoom(z, fn) {
    if (map.getZoom() >= z || !doux()) { fn(); return () => {} }
    const guetter = () => {
      if (map.getZoom() < z) return
      map.off('zoom', guetter)
      fn()
    }
    map.on('zoom', guetter)
    return () => map.off('zoom', guetter)
  }

  let nomsMontres = false
  map.on('zoom', () => {
    const montrer = map.getZoom() >= ZOOM_DES_NOMS
    if (montrer === nomsMontres || !stylePret) return
    nomsMontres = montrer
    map.setConfigProperty('basemap', 'showPlaceLabels', montrer)
  })

  /* Les communes qui ont déjà leur carte, allumées sur la France */
  function poserCommunes() {
    try {
      poserSource(map, 'op-communes', {
        type: 'FeatureCollection',
        features: communes.map((c) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [c.lng, c.lat] }, properties: {} })),
      })
      poserCouche(map, { id: 'op-communes-halo', type: 'circle', source: 'op-communes', maxzoom: 9, paint: { 'circle-radius': 10, 'circle-color': accent, 'circle-blur': 1, 'circle-opacity': 0.45 } })
      poserCouche(map, { id: 'op-communes', type: 'circle', source: 'op-communes', maxzoom: 9, paint: { 'circle-radius': 3, 'circle-color': theme === 'dark' ? '#ffffff' : accent, 'circle-opacity': 0.95 } })
    } catch { /* points décoratifs */ }
  }

  /* ─── La boucle d'images ───
   * La respiration des points et du contour, le sonar, l'horloge et le
   * temps qu'il fait, l'orbite de l'attente et celle d'une étape de visite. */
  let image = 0
  let avant = performance.now()
  function boucle(t) {
    image = requestAnimationFrame(boucle)
    // Une image en retard ne fait pas sauter la scène, une machine lente ne la ralentit pas
    const dt = Math.min(0.25, (t - avant) / 1000)
    avant = t
    if (document.hidden) return
    if (doux() && map.getLayer('op-communes-halo')) {
      const k = (Math.sin(t / 700) + 1) / 2
      map.setPaintProperty('op-communes-halo', 'circle-radius', 7 + k * 9)
      map.setPaintProperty('op-communes-halo', 'circle-opacity', 0.2 + k * 0.4)
    }
    if (doux() && map.getLayer('op-contour-halo')) {
      map.setPaintProperty('op-contour-halo', 'line-opacity', 0.2 + ((Math.sin(t / 900) + 1) / 2) * 0.25)
    }
    signaux.animer(t)
    if (horloge.actif) {
      horloge.pas(dt)
      meteo.pas(horloge.heure, dt)
    }
    if (map.isMoving()) return
    if (mode === 'attente' && orbite.centre && doux()) tourner(dt)
    else if (sejour && doux()) map.setBearing(map.getBearing() + VISITE_DEG_S * dt)
  }
  image = requestAnimationFrame(boucle)

  // L'orbite : le cap tourne, le centre glisse vers la mairie, la marge rejoint la zone libre
  function tourner(dt) {
    const k = Math.min(1, dt * 0.8)
    orbite.centre = [orbite.centre[0] + (orbite.cible[0] - orbite.centre[0]) * k, orbite.centre[1] + (orbite.cible[1] - orbite.centre[1]) * k]
    paddingPose = rapprocher(paddingPose, zone, k)
    map.jumpTo({ center: orbite.centre, bearing: map.getBearing() + ORBITE_DEG_S * dt, padding: paddingPose })
  }
  const rapprocher = (a, b, k) => Object.fromEntries(Object.keys(SANS_MARGE).map((c) => [c, (a[c] ?? 0) + ((b[c] ?? 0) - (a[c] ?? 0)) * k]))

  // Un vol de la caméra, qui emmène la marge de la zone libre avec lui
  function voler(camera, { duree, courbeVol = DOUX, vol = 'flyTo', curve = 1.42 } = {}) {
    paddingPose = zone
    const options = { ...camera, padding: zone, duration: doux() ? duree : 0, easing: courbeVol, essential: true }
    if (vol === 'flyTo') map.flyTo({ ...options, curve })
    else map.easeTo(options)
  }

  // Le côté le plus court de la zone libre, en pixels
  const coteLibre = () => Math.max(200, Math.min(
    conteneur.clientWidth - zone.left - zone.right,
    conteneur.clientHeight - zone.top - zone.bottom,
  ))
  const etroit = () => conteneur.clientWidth < 640

  function cycleAccueil() {
    if (mode !== 'accueil') return
    bascule = !bascule
    map.easeTo({ ...(bascule ? FRANCE_B : FRANCE_A), duration: doux() ? 16000 : 0, easing: (t) => t * t * (3 - 2 * t), essential: true })
    minuteurAccueil = setTimeout(cycleAccueil, 18000)
  }

  /* ─── L'attente ─── */

  function commencerAttente() {
    mode = 'attente'
    orbite.centre = map.getCenter().toArray()
    orbite.cible = origine || orbite.centre
    if (!doux()) return
    horloge.demarrer(heureDuTheme(theme))
    meteo.demarrer()
  }

  /* Les projets arrivent : le temps se dégage, l'horloge court jusqu'à l'heure
   * du thème, et la caméra remonte au-dessus de la commune. */
  function finirAttente({ camera = true } = {}) {
    meteo.arreter()
    horloge.ramener(heureDuTheme(theme))
    if (!['plongee', 'attente'].includes(mode)) return
    mode = 'localisation'
    jeton++
    if (!camera) return
    const centre = origine || map.getCenter().toArray()
    voler({ center: centre, zoom: zoomDeCommune(population), pitch: 45, bearing: 0 }, { duree: 3400, vol: 'easeTo' })
  }

  /* ─── Les cadrages ─── */

  /* Recale la caméra d'après la position réelle des points à l'écran
   * (`project` tient compte du relief et de l'inclinaison) : leur boîte doit
   * remplir la zone libre. */
  function corrigerCadre(coords, zoomMax, passes, j) {
    if (j !== jeton) return
    const W = conteneur.clientWidth, H = conteneur.clientHeight
    const z = zone
    const pts = coords.map((c) => map.project(c))
    const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x))
    const y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y))
    const echelle = Math.min(Math.max(200, W - z.left - z.right) / Math.max(1, x1 - x0), Math.max(160, H - z.top - z.bottom) / Math.max(1, y1 - y0))
    const zoom = Math.min(zoomMax, map.getZoom() + Math.max(-2, Math.min(1.5, Math.log2(echelle))))
    const dx = (x0 + x1) / 2 - (z.left + (W - z.right)) / 2
    const dy = (y0 + y1) / 2 - (z.top + (H - z.bottom)) / 2
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24 && Math.abs(zoom - map.getZoom()) < 0.15) return
    voler({ center: map.unproject([(x0 + x1) / 2, (y0 + y1) / 2]).toArray(), zoom }, { duree: 1100, vol: 'easeTo', courbeVol: (t) => t * (2 - t) })
    if (passes > 1) map.once('moveend', () => { try { corrigerCadre(coords, zoomMax, passes - 1, j) } catch { /* carte détruite */ } })
  }

  // La vue de dessus de points [lng, lat], dans la zone libre
  function vueDe(coords, zoomMax) {
    const W = conteneur.clientWidth - zone.left - zone.right
    const H = conteneur.clientHeight - zone.top - zone.bottom
    return coords.length === 1 ? { center: coords[0], zoom: Math.min(zoomMax, 14.6) } : vueMercator(coords, W, H, zoomMax)
  }

  function recadrer() {
    if (!projets.length || !['localisation', 'ensemble'].includes(mode)) return
    if (map.isMoving()) { recadrageEnAttente = true; return }
    const j = ++jeton
    const coords = coeurDesPoints(projets.map((p) => [p.lng, p.lat]))
    voler({ ...vueDe(coords, ZOOM_ENSEMBLE_MAX), pitch: 42, bearing: 0 }, { duree: 1500, vol: 'easeTo' })
    map.once('moveend', () => { try { corrigerCadre(coords, ZOOM_ENSEMBLE_MAX, 1, j) } catch { /* carte détruite */ } })
  }
  map.on('moveend', () => {
    if (!recadrageEnAttente) return
    recadrageEnAttente = false
    plus(0, recadrer)
  })

  /* ─── Ce que la scène pose ─── */

  const calques = []
  const retirer = (ids, source) => {
    for (const id of ids) { try { if (map.getLayer(id)) map.removeLayer(id) } catch { /* déjà retirée */ } }
    try { if (source && map.getSource(source)) map.removeSource(source) } catch { /* déjà retirée */ }
  }

  /* L'emprise d'un projet, posée au sol : une teinte légère et son contour
   * qui se dessine. Sous les bâtiments en volume, qui la cachent comme ils
   * cachent la rue. */
  function poserEmprise(geometrie) {
    const id = `op-emprise-${compteur++}`
    const ids = []
    const anneaux = anneauxDe(geometrie)
    if (anneaux.length) {
      poserSource(map, id, { type: 'Feature', geometry: geometrie, properties: {} })
      poserCouche(map, { id: `${id}-sol`, type: 'fill', source: id, metadata: AU_SOL, paint: { 'fill-color': accent, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 900 } } })
      ids.push(`${id}-sol`)
      requestAnimationFrame(() => { try { map.setPaintProperty(`${id}-sol`, 'fill-opacity', 0.24) } catch { /* retirée */ } })
    }
    const traits = anneaux.length ? { type: 'MultiLineString', coordinates: anneaux } : geometrie
    poserSource(map, `${id}-trait`, { type: 'Feature', geometry: traits, properties: {} }, { lineMetrics: true })
    const ligne = !anneaux.length
    if (ligne) {
      poserCouche(map, { id: `${id}-lueur`, type: 'line', source: `${id}-trait`, metadata: AU_SOL, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': accent, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, 8, 17, 22], 'line-blur': 8, 'line-opacity': 0.4 } })
      ids.push(`${id}-lueur`)
    }
    poserCouche(map, {
      id: `${id}-trait`, type: 'line', source: `${id}-trait`, metadata: AU_SOL,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, ligne ? 3 : 1.8, 17, ligne ? 8 : 4], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)'] },
    })
    ids.push(`${id}-trait`)
    calques.push({ ids, sources: [id, `${id}-trait`] })
    dessinerLigne(map, `${id}-trait`, accent, { duree: 1400, sansAnimation: !doux() })
  }

  /* ─── Les étapes de la visite ─── */

  // Le cap de la prochaine étape : il tourne d'un pas franc, pour que chaque étape montre une autre façade
  let cap = RUE.bearing
  function etape(p, surProjet) {
    const c = cadrageDeVisite(p, coteLibre())
    cap = (cap + 70 + Math.random() * 50) % 360
    sejour = false
    etapesVues++
    surProjet?.(p)
    reperes.mettreEnAvant(cleDe(p))
    voler({ ...c, bearing: cap }, { duree: VOL_MS, curve: 1.3 })
  }

  return {
    map,

    /** Les marges de l'écran occupées par l'interface, que les cadrages évitent. */
    zoneLibre(z) { zone = { ...SANS_MARGE, ...z } },

    poserCommunes(liste) {
      communes = liste.filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng))
      // Style encore en chargement : le décor les posera avec le reste
      if (stylePret) poserCommunes()
    },

    async changerTheme(t) {
      if (t === theme) return
      theme = t
      try {
        const fond = await fondDuTheme(t, nomsMontres)
        if (theme === t) changerFond(map, fond, poserDecor)
      } catch { console.warn('[demo] fond du thème injoignable, fond conservé') }
    },

    changerAccent(couleur) {
      accent = couleur || accentParDefaut()
      for (const [id, prop] of [['op-communes-halo', 'circle-color'], ['op-contour', 'line-color'], ['op-contour-halo', 'line-color']]) {
        try { if (map.getLayer(id)) map.setPaintProperty(id, prop, accent) } catch { /* absente */ }
      }
      signaux.teinter(teinteDuSonar())
      if (!stylePret) return
      const d = decor()
      try {
        map.setConfigProperty('basemap', 'colorBuildingSelect', d.colorBuildingSelect)
        map.setConfigProperty('basemap', 'colorBuildingHighlight', d.colorBuildingHighlight)
      } catch { /* plan absent */ }
    },

    accueil() {
      clearTimeout(minuteurAccueil)
      mode = 'accueil'
      minuteurAccueil = setTimeout(cycleAccueil, 1200)
    },

    /* La plongée du ciel jusqu'à la mairie, au niveau de la rue, d'un seul
     * vol : l'annuaire des communes situe la mairie dès la saisie, la caméra
     * n'a pas à se reprendre une fois posée. Sans mairie connue, le centre
     * de la commune. */
    plonger({ lat, lng, population: habitants = 0, mairie = null }) {
      clearTimeout(minuteurAccueil)
      const ici = mairie && Number.isFinite(mairie.lng) ? [mairie.lng, mairie.lat] : [lng, lat]
      origine = ici
      population = habitants
      mode = 'plongee'
      const j = ++jeton
      // Le point de la mairie paraît quand la ville se dessine sous la caméra
      quandZoom(ZOOM_DE_LA_MAIRIE, () => { if (j === jeton || mode === 'attente') reperes.mairie(origine) })
      voler({ center: ici, zoom: etroit() ? RUE.zoomEtroit : RUE.zoom, pitch: RUE.pitch, bearing: RUE.bearing }, { duree: PLONGEE_MS, courbeVol: PLONGEE, curve: 1.5 })
      map.once('moveend', () => { if (j === jeton) commencerAttente() })
    },

    dessinerContour(geometrie) {
      const poser = () => {
        /* Hors de la commune, le sol passe sous un voile : la commune reste
         * en pleine lumière, ses projets ne disputent plus rien au fond */
        poserSource(map, 'op-voile', horsDe(geometrie))
        poserCouche(map, { id: 'op-voile', type: 'fill', source: 'op-voile', metadata: AU_SOL, paint: { 'fill-color': fondDuVoile, 'fill-opacity': 0, 'fill-opacity-transition': { duration: doux() ? 2200 : 0 } } })
        voiler(clarte)
        poserSource(map, 'op-contour', { type: 'Feature', geometry: geometrie, properties: {} }, { lineMetrics: true })
        poserCouche(map, { id: 'op-contour-halo', type: 'line', source: 'op-contour', metadata: AU_SOL, paint: { 'line-color': accent, 'line-width': 14, 'line-blur': 12, 'line-opacity': 0.3 } })
        poserCouche(map, { id: 'op-contour', type: 'line', source: 'op-contour', metadata: AU_SOL, paint: { 'line-width': 2.5, 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)'] } })
        // Le contour se dessine quand la plongée passe à l'échelle de la commune
        arreterContour()
        let arreterDessin = () => {}
        const oublier = quandZoom(ZOOM_DU_CONTOUR, () => {
          try { map.setPaintProperty('op-voile', 'fill-opacity', VOILE) } catch { return }
          arreterDessin = dessinerLigne(map, 'op-contour', accent, { duree: 2600, sansAnimation: !doux() })
        })
        arreterContour = () => { oublier(); arreterDessin() }
      }
      // `isStyleLoaded` attend aussi les tuiles, et `idle` ne vient jamais tant que la scène respire
      stylePret ? poser() : map.once('style.load', poser)
    },

    /* La mairie telle que la situe l'annuaire du service public, que le
     * serveur trouve quelques secondes après le départ : le point, le sonar
     * et le centre de l'orbite y glissent, sans que la caméra se reprenne. */
    poserMairie({ lat, lng }) {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
      const ici = [lng, lat]
      // Une position très éloignée de celle de l'annuaire des communes n'est pas la même mairie
      if (origine && distanceM(origine, ici) > 3000) return
      origine = ici
      orbite.cible = ici
      reperes.mairie(ici)
      signaux.deplacerSonar(ici)
    },

    sonar(actif) {
      signaux.sonar(actif && origine ? origine : null, teinteDuSonar())
    },

    // Une source lue : un arc arrive de loin et retombe sur la mairie, ou sur la punaise du projet qu'elle atteste
    source(nature, cible) {
      const vers = cible && Number.isFinite(cible.lng) ? [cible.lng, cible.lat] : origine
      if (!vers || !doux() || !stylePret) return
      const portee = metresParPixel(map.getZoom(), vers[1]) * coteLibre() * (0.7 + Math.random() * 0.6)
      try { signaux.arc(COULEURS_SOURCES[nature] || accent, deplacer(vers, portee, Math.random() * 2 * Math.PI), vers) } catch { /* style occupé */ }
    },

    finirAttente,

    /** La position à l'écran d'un point, pour y faire voler une carte de la main. */
    positionEcran({ lng, lat }) {
      if (!Number.isFinite(lng)) return null
      try {
        const p = map.project([lng, lat])
        const r = conteneur.getBoundingClientRect()
        return { x: r.left + p.x, y: r.top + p.y }
      } catch { return null }
    },

    // Un projet localisé : sa punaise se pose, son emprise ou son tracé se dessine au sol, ses bâtiments attendent la rue
    poserProjet({ lat, lng, geometry, title, cover, recadrer: avecCadre = true, etiquetteMs = 6000 }) {
      const p = { lng, lat, geometry, title, cover }
      projets.push(p)
      try { if (geometry && geometry.type !== 'Point') poserEmprise(geometry) } catch { /* la punaise suffit */ }
      eclairage.ajouter(p)
      reperes.punaise([lng, lat], title, { accent, etiquetteMs, cle: cleDe(p) })
      if (avecCadre) recadrer()
    },

    poserPhoto(lat, lng, url, options = {}) {
      const cle = cleDe({ lat, lng })
      const p = projets.find((x) => cleDe(x) === cle)
      if (p && !p.cover) p.cover = url
      reperes.photo([lng, lat], url, { ...options, cle })
    },

    /* La visite des projets au niveau de la rue : une étape toutes les sept
     * secondes et demie, tant que la machine travaille. `surProjet` reçoit le
     * projet regardé, puis `null` quand la visite rend la vue d'ensemble. */
    visiter({ surProjet } = {}) {
      if (!doux() || !projets.length) return
      const j = ++jeton
      mode = 'visite'
      etapesVues = 0
      const etapes = ordreDeVisite(projets, origine || [projets[0].lng, projets[0].lat])
      let i = 0
      const suivante = () => {
        if (j !== jeton) return
        if (i >= etapes.length && etapes.length < ETAPES_POUR_BOUCLER) {
          surProjet?.(null)
          this.ensemble()
          return
        }
        etape(etapes[i % etapes.length], surProjet)
        i++
        map.once('moveend', () => {
          if (j !== jeton) return
          sejour = true
          eclairage.regarder()
          plus(SEJOUR_MS, () => { if (j === jeton) suivante() })
        })
      }
      // La vue d'ensemble se laisse lire un instant avant la première descente
      plus(1800, suivante)
    },

    /** Les étapes que la visite a montrées. */
    get etapesVues() { return etapesVues },

    arreterVisite() {
      if (mode !== 'visite') return
      jeton++
      sejour = false
      reperes.mettreEnAvant(null)
    },

    /* Un cadrage unique sur des points connus d'avance (rejeu d'une carte déjà
     * prête) : le vol calculé en Mercator, puis la correction une fois posé */
    cadrer(points, duree = 2400) {
      if (!points?.length) return
      recadrageEnAttente = false
      mode = 'localisation'
      const j = ++jeton
      const coords = coeurDesPoints(points.map((p) => [p.lng, p.lat]))
      voler({ ...vueDe(coords, ZOOM_ENSEMBLE_MAX), pitch: 40, bearing: 0 }, { duree, curve: 1.3 })
      if (!doux()) return
      map.once('moveend', () => {
        if (j !== jeton) return
        try { corrigerCadre(coords, ZOOM_ENSEMBLE_MAX, 3, j) } catch { /* carte détruite */ }
      })
    },

    /* Le survol final : la caméra descend au niveau de la rue sur les
     * projets les plus parlants, l'un après l'autre (leurs bâtiments
     * s'allument), puis remonte en vue d'ensemble */
    survol(points, { surProjet, surFin, pas = 5200, vol = VOL_MS, fin = 2600 } = {}) {
      if (!points?.length || !doux()) { this.ensemble(); surFin?.(); return }
      mode = 'survol'
      const j = ++jeton
      const n = ++survols
      const etapes = points.slice(0, 3)
      let i = 0
      const suivant = () => {
        if (j !== jeton) return
        if (i >= etapes.length) {
          surProjet?.(null)
          // La vue d'ensemble prend son propre jeton de caméra : la fin du
          // survol ne dépend plus que de son arrêt
          this.ensemble()
          plus(fin, () => { if (n === survols) surFin?.() })
          return
        }
        const p = etapes[i]
        const c = cadrageDeVisite(p, coteLibre())
        cap = (cap + 70 + Math.random() * 50) % 360
        sejour = false
        surProjet?.(p)
        reperes.mettreEnAvant(cleDe(p))
        voler({ ...c, bearing: cap }, { duree: vol, curve: 1.3 })
        map.once('moveend', () => { if (j === jeton) { sejour = true; eclairage.regarder() } })
        i++
        plus(pas, suivant)
      }
      suivant()
    },

    arreterSurvol() {
      jeton++
      survols++
      sejour = false
    },

    /* La vue d'ensemble de fin, un peu inclinée : `fitBounds` cadre comme si
     * la caméra était à plat, puis incline, et la vue dérivait vers le haut */
    ensemble() {
      reperes.reduirePhotos()
      sejour = false
      if (!projets.length) return
      recadrageEnAttente = false
      mode = 'ensemble'
      const j = ++jeton
      const coords = coeurDesPoints(projets.map((p) => [p.lng, p.lat]))
      voler({ ...vueDe(coords, ZOOM_ENSEMBLE_MAX), pitch: 35, bearing: 0 }, { duree: 2800, curve: 1.3 })
      if (!doux()) return
      map.once('moveend', () => { try { corrigerCadre(coords, ZOOM_ENSEMBLE_MAX, 1, j) } catch { /* carte détruite */ } })
    },

    // Retour à l'accueil : la scène se vide et la caméra remonte sur la France
    remettre() {
      jeton++
      for (const m of minuteurs) clearTimeout(m)
      minuteurs.clear()
      sejour = false
      orbite.centre = orbite.cible = null
      meteo.couper()
      horloge.arreter()
      reperes.vider()
      signaux.vider()
      eclairage.vider()
      arreterContour()
      for (const c of calques) {
        retirer(c.ids)
        for (const source of c.sources) retirer([], source)
      }
      calques.length = 0
      retirer(['op-contour', 'op-contour-halo'], 'op-contour')
      retirer(['op-voile'], 'op-voile')
      projets = []
      origine = null
      etapesVues = 0
      recadrageEnAttente = false
      this.changerAccent(null)
      paddingPose = SANS_MARGE
      map.flyTo({ ...FRANCE_A, padding: SANS_MARGE, duration: doux() ? 3000 : 0, essential: true })
      this.accueil()
    },

    detruire() {
      clearTimeout(minuteurAccueil)
      for (const m of minuteurs) clearTimeout(m)
      cancelAnimationFrame(image)
      arreterContour()
      eclairage.detruire()
      map.remove()
    },
  }
}
