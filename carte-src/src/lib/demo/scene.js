/* La scène de l'écran de génération : la carte est le spectacle.
 *
 * La France sur le globe tourne lentement à l'accueil, avec les communes qui
 * ont déjà leur carte allumées dessus. Au lancement, la caméra plonge sur la
 * commune et son contour se dessine ; un sonar part de la mairie pendant la
 * lecture des sources, des arcs de collecte y convergent ; pendant l'analyse
 * la caméra tourne ; à la localisation, chaque projet sort de terre (emprise
 * en volume, ou faisceau au-dessus d'une adresse) et la caméra recadre pour
 * les montrer tous ; les photos se posent ; à la fin, un survol des projets
 * les plus parlants, puis la vue d'ensemble.
 *
 * Le fond est celui de la carte publique (basemaps_v2, clair ou sombre), avec
 * le relief et les bâtiments en volume. Tout ce que la scène pose porte le
 * préfixe « op- » : changer de thème garde la scène telle quelle
 * (garderNosCouches), seuls le ciel et le relief sont reposés. */
import maplibregl from 'maplibre-gl'
import { dessinerLigne } from '@admin/carte/animer.js'
import { pickBasemap, styleDuFond } from '@admin/carte/fonds.js'
import { garderNosCouches, poserCouche, poserSource, relief } from '@admin/carte/outils.js'
import { lireFonds } from '@/lib/donnees/espace.js'
import { arc, boiteDe, coeurDesPoints, disqueAutour, horsDe, vueMercator } from './cadrage.js'
import { creerReperes } from './scene-reperes.js'

/* Ce qui distingue le jour de la nuit, hors du fond lui-même : le ciel et
 * l'ombrage du relief */
const AMBIANCES = {
  light: {
    ciel: { 'sky-color': '#b9d6f7', 'horizon-color': '#f2f6fb', 'fog-color': '#f2f6fb', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7 },
    ombrage: { 'hillshade-shadow-color': '#6f6757', 'hillshade-highlight-color': '#ffffff', 'hillshade-accent-color': '#d8cfc0', 'hillshade-exaggeration': 0.35 },
  },
  dark: {
    ciel: { 'sky-color': '#05070d', 'horizon-color': '#1b2a4a', 'fog-color': '#05070d', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7 },
    ombrage: { 'hillshade-shadow-color': '#000000', 'hillshade-highlight-color': '#3a4660', 'hillshade-accent-color': '#0d1320', 'hillshade-exaggeration': 0.45 },
  },
}
// L'atmosphère s'efface en descendant : l'horizon du globe, pas d'une rue
const ATMOSPHERE = ['interpolate', ['linear'], ['zoom'], 0, 1, 6, 0.45, 9, 0]
const RELIEF_DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

// Le globe vu de haut, la France au centre, puis plus près et incliné : la caméra va de l'un à l'autre
const FRANCE_A = { center: [2.4, 46.2], zoom: 4.3, pitch: 8, bearing: 0 }
const FRANCE_B = { center: [3.2, 45.6], zoom: 5, pitch: 38, bearing: -8 }

// Hauteur des volumes de projet, en mètres : assez haut pour dépasser les bâtiments
const VOLUME_M = 70
const FAISCEAU_RAYON_M = 16
// L'opacité du voile posé hors de la commune
const VOILE = 0.62
/* Ce que le fond montre et que la scène tait : commerces et arrêts (poi),
 * numéros des maisons, cartouches des routes (D 400, N 142) */
const BRUIT_DU_FOND = /^poi$|housenumber|shield/i
/* Une couleur par nature de source : deux ou trois arcs de couleurs
 * différentes qui convergent sur la même punaise, c'est le recoupement
 * rendu visible */
export const COULEURS_SOURCES = { mairie: '#2dd4bf', marche: '#f59e0b', presse: '#a78bfa', document: '#60a5fa' }

/** La couleur d'une variable CSS en #rrggbb, que MapLibre sait lire (la charte écrit en oklch). */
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

export function webglDisponible() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export async function creerScene(conteneur, { theme: themeDeDepart, sansAnimation }) {
  let theme = themeDeDepart
  const accentParDefaut = () => couleurDeLaCharte('--mod-carte')
  let accent = accentParDefaut()
  let zoneLibre = { top: 140, bottom: 260, left: 80, right: 80 }
  const doux = () => !sansAnimation()

  const styleDuTheme = async (t) => styleDuFond(pickBasemap(await lireFonds(), { theme: t }))

  const map = new maplibregl.Map({
    container: conteneur,
    style: await styleDuTheme(theme),
    ...FRANCE_A,
    interactive: false,
    // Les crédits restent affichés : OpenStreetMap et ses services les exigent
    attributionControl: { compact: true },
    fadeDuration: 200,
  })
  const reperes = creerReperes(map)

  /* Le registre de la génération en cours */
  let mode = 'repos' // repos | accueil | plongee | orbite
  let minuteurAccueil = 0
  let bascule = false
  let projets = []
  let centreCommune = null
  let origine = null
  let recadrageEnAttente = false
  let recentrageEnAttente = false
  let jeton = 0
  let compteur = 0
  let communes = []
  let arreterContour = () => {}
  let aPlat = false
  let stylePret = false

  /* Le décor posé sur chaque style : projection, ciel, relief, bâtiments.
   * `style.load` part au démarrage et à chaque changement de thème. */
  function poserDecor() {
    stylePret = true
    const a = AMBIANCES[theme]
    if (!aPlat) { try { map.setProjection({ type: 'globe' }) } catch { /* projection plane, très bien aussi */ } }
    try { map.setSky({ ...a.ciel, 'atmosphere-blend': ATMOSPHERE }) } catch { /* sans ciel */ }
    try {
      if (!map.getSource('op-dem')) map.addSource('op-dem', { type: 'raster-dem', tiles: [RELIEF_DEM], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Relief : Mapzen, AWS' })
      map.setTerrain({ source: 'op-dem', exaggeration: 1.1 })
      if (!map.getLayer('op-ombrage')) poserCouche(map, { id: 'op-ombrage', type: 'hillshade', source: 'op-dem', metadata: { 'op:place': 'sous' }, paint: a.ombrage })
      else for (const [p, v] of Object.entries(a.ombrage)) map.setPaintProperty('op-ombrage', p, v)
    } catch { /* relief indisponible : carte plate */ }
    try { relief(map, true, theme) } catch { /* sans bâtiments */ }
    try { if (map.getLayer('op-voile')) map.setPaintProperty('op-voile', 'fill-color', couleurDeLaCharte('--background')) } catch { /* sans voile */ }
    effacerEtiquettesDeLoin()
    poserCommunes()
  }

  /* Vu du ciel, les noms des pays et des régions brouillaient la promesse :
   * le globe reste muet, les noms reviennent en descendant sur la commune.
   * Les lieux du fond (commerces, arrêts) restent cachés : la scène est aux projets. */
  function effacerEtiquettesDeLoin() {
    const fondu = ['interpolate', ['linear'], ['zoom'], 6.5, 0, 8.5, 1]
    for (const couche of map.getStyle()?.layers || []) {
      if (couche.type !== 'symbol' || couche.id.startsWith('op-')) continue
      // Commerces, arrêts, cartouches des routes et numéros disputeraient la vedette aux projets
      if (BRUIT_DU_FOND.test(couche['source-layer'] || '') || BRUIT_DU_FOND.test(couche.id)) { map.setLayoutProperty(couche.id, 'visibility', 'none'); continue }
      try {
        map.setPaintProperty(couche.id, 'text-opacity', fondu)
        map.setPaintProperty(couche.id, 'icon-opacity', fondu)
      } catch { /* couche sans texte */ }
    }
  }
  map.on('style.load', poserDecor)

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

  /* La respiration des points et du contour, l'orbite pendant l'analyse */
  let image = 0
  function boucle(t) {
    image = requestAnimationFrame(boucle)
    if (document.hidden) return
    if (doux() && map.getLayer('op-communes-halo')) {
      const k = (Math.sin(t / 700) + 1) / 2
      map.setPaintProperty('op-communes-halo', 'circle-radius', 7 + k * 9)
      map.setPaintProperty('op-communes-halo', 'circle-opacity', 0.2 + k * 0.4)
    }
    if (doux() && map.getLayer('op-contour-halo')) {
      map.setPaintProperty('op-contour-halo', 'line-opacity', 0.2 + ((Math.sin(t / 900) + 1) / 2) * 0.25)
    }
    if (doux() && mode === 'orbite' && !map.isMoving()) map.setBearing(map.getBearing() + 0.05)
  }
  image = requestAnimationFrame(boucle)

  map.on('moveend', () => {
    if (recadrageEnAttente) { recadrageEnAttente = false; recentrageEnAttente = false; reframe() }
    else if (recentrageEnAttente) recentrerSurMairie()
  })

  /* Le globe ne gère pas le relief au centre de la vue : dans une commune en
   * hauteur, tout ce qui est posé au sol s'affichait décalé vers le haut
   * (Ambilly, 420 m : environ 250 px). Une fois la caméra sur la commune, où
   * globe et carte plane se confondent, la carte passe à plat. */
  function passerAPlat() {
    aPlat = true
    try { map.setProjection({ type: 'mercator' }) } catch { /* projection inchangée */ }
  }

  function cycleAccueil() {
    if (mode !== 'accueil') return
    bascule = !bascule
    map.easeTo({ ...(bascule ? FRANCE_B : FRANCE_A), duration: doux() ? 16000 : 0, easing: (t) => t * t * (3 - 2 * t), essential: true })
    minuteurAccueil = setTimeout(cycleAccueil, 18000)
  }

  /* Recale la caméra d'après la position réelle des points à l'écran
   * (`project` tient compte du relief et de l'inclinaison) : leur boîte doit
   * remplir la zone libre entre le bandeau et l'établi. */
  function corrigerCadre(coords, zoomMax, passes, j) {
    if (j !== jeton) return
    const W = conteneur.clientWidth, H = conteneur.clientHeight
    const z = zoneLibre
    const pts = coords.map((c) => map.project(c))
    const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x))
    const y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y))
    const echelle = Math.min(Math.max(200, W - z.left - z.right) / Math.max(1, x1 - x0), Math.max(160, H - z.top - z.bottom) / Math.max(1, y1 - y0))
    const zoom = Math.min(zoomMax, map.getZoom() + Math.max(-2, Math.min(1.5, Math.log2(echelle))))
    const dx = (x0 + x1) / 2 - (z.left + (W - z.right)) / 2
    const dy = (y0 + y1) / 2 - (z.top + (H - z.bottom)) / 2
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24 && Math.abs(zoom - map.getZoom()) < 0.15) return
    map.easeTo({
      center: map.unproject([(x0 + x1) / 2, (y0 + y1) / 2]),
      zoom,
      offset: [(z.left + (W - z.right)) / 2 - W / 2, (z.top + (H - z.bottom)) / 2 - H / 2],
      duration: 1100, easing: (t) => t * (2 - t), freezeElevation: true, essential: true,
    })
    if (passes > 1) map.once('moveend', () => { try { corrigerCadre(coords, zoomMax, passes - 1, j) } catch { /* carte détruite */ } })
  }

  function reframe() {
    if (!projets.length) return
    if (map.isMoving()) { recadrageEnAttente = true; return }
    mode = 'plongee'
    if (projets.length === 1) {
      map.easeTo({ center: projets[0], zoom: 14.6, pitch: 48, bearing: 0, duration: doux() ? 1500 : 0, essential: true })
      return
    }
    map.fitBounds(boiteDe(projets), { padding: zoneLibre, pitch: 42, bearing: 0, maxZoom: 15, duration: doux() ? 1500 : 0, essential: true })
  }

  function recentrerSurMairie() {
    recentrageEnAttente = false
    if (!origine || projets.length) return
    map.easeTo({ center: [origine.lng, origine.lat], duration: doux() ? 1400 : 0, essential: true })
  }

  /* Les calques posés pour un projet ou une source, retirés au retour à l'accueil */
  const calques = []
  const retirer = (ids, source) => {
    for (const id of ids) { try { if (map.getLayer(id)) map.removeLayer(id) } catch { /* déjà retiré */ } }
    try { if (source && map.getSource(source)) map.removeSource(source) } catch { /* déjà retirée */ }
  }

  function leverEmprise(geometrie) {
    const id = `op-emprise-${compteur++}`
    poserSource(map, id, { type: 'Feature', geometry: geometrie, properties: {} })
    const ids = []
    if (/Polygon/.test(geometrie.type)) {
      poserCouche(map, { id: `${id}-sol`, type: 'fill', source: id, metadata: { 'op:place': 'sous' }, paint: { 'fill-color': accent, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 900 } } })
      poserCouche(map, { id: `${id}-volume`, type: 'fill-extrusion', source: id, paint: { 'fill-extrusion-color': accent, 'fill-extrusion-opacity': 0.82, 'fill-extrusion-height': 0, 'fill-extrusion-height-transition': { duration: 1400, delay: 150 } } })
      ids.push(`${id}-sol`, `${id}-volume`)
    }
    poserCouche(map, { id: `${id}-trait`, type: 'line', source: id, paint: { 'line-color': accent, 'line-width': /Line/.test(geometrie.type) ? 4 : 2, 'line-opacity': 0, 'line-opacity-transition': { duration: 900 } } })
    ids.push(`${id}-trait`)
    calques.push({ ids, source: id })
    requestAnimationFrame(() => {
      try {
        if (map.getLayer(`${id}-sol`)) map.setPaintProperty(`${id}-sol`, 'fill-opacity', 0.25)
        if (map.getLayer(`${id}-volume`)) map.setPaintProperty(`${id}-volume`, 'fill-extrusion-height', VOLUME_M)
        map.setPaintProperty(`${id}-trait`, 'line-opacity', 0.95)
      } catch { /* retiré entre-temps */ }
    })
  }

  // Un projet ponctuel n'a pas d'emprise à lever : un faisceau monte de son adresse
  function leverFaisceau(lng, lat) {
    const id = `op-faisceau-${compteur++}`
    poserSource(map, id, { type: 'Feature', geometry: disqueAutour(lng, lat, FAISCEAU_RAYON_M), properties: {} })
    poserCouche(map, { id, type: 'fill-extrusion', source: id, paint: { 'fill-extrusion-color': accent, 'fill-extrusion-opacity': 0.75, 'fill-extrusion-height': 0, 'fill-extrusion-height-transition': { duration: 1300, delay: 100 } } })
    calques.push({ ids: [id], source: id })
    requestAnimationFrame(() => { try { map.setPaintProperty(id, 'fill-extrusion-height', VOLUME_M * 1.6) } catch { /* retiré */ } })
  }

  /* Un arc de collecte, dessiné comme une comète : la tête file vers la
   * cible, la queue s'efface derrière elle */
  function tracerArc(couleur, depart, arrivee) {
    const id = `op-arc-${compteur++}`
    poserSource(map, id, { type: 'Feature', geometry: { type: 'LineString', coordinates: arc(depart, arrivee) }, properties: {} }, { lineMetrics: true })
    poserCouche(map, { id, type: 'line', source: id, layout: { 'line-cap': 'round' }, paint: { 'line-width': 3, 'line-blur': 0.5, 'line-gradient': ['literal', 'rgba(0,0,0,0)'] } })
    const debut = performance.now()
    const DUREE = 1100
    const QUEUE = 0.45
    const pas = (t) => {
      if (!map.getLayer(id)) return
      const k = Math.min(1.45, (t - debut) / DUREE)
      const tete = Math.min(1, k)
      const fin = Math.max(0, k - QUEUE)
      if (k >= 1.45) { retirer([id], id); return }
      const arrets = [0, 'rgba(0,0,0,0)']
      if (fin > 0) arrets.push(fin, 'rgba(0,0,0,0)')
      arrets.push(Math.max(fin + 0.0001, tete - 0.0001), couleur)
      if (tete < 1) arrets.push(tete, 'rgba(0,0,0,0)')
      else arrets.push(1, couleur)
      try { map.setPaintProperty(id, 'line-gradient', ['interpolate', ['linear'], ['line-progress'], ...dedoublonner(arrets)]) } catch { return }
      requestAnimationFrame(pas)
    }
    requestAnimationFrame(pas)
  }

  return {
    map,

    /** Les marges de l'écran occupées par l'interface, que les cadrages évitent. */
    zoneLibre(z) { zoneLibre = z },

    poserCommunes(liste) {
      communes = liste.filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng))
      // Style encore en chargement : le décor les posera avec le reste
      if (stylePret) poserCommunes()
    },

    async changerTheme(t) {
      if (t === theme) return
      theme = t
      try {
        const style = await styleDuTheme(t)
        if (theme === t) { stylePret = false; map.setStyle(style, { transformStyle: garderNosCouches }) }
      } catch { console.warn('[demo] fond du thème injoignable, fond conservé') }
    },

    changerAccent(couleur) {
      accent = couleur || accentParDefaut()
      for (const [id, prop] of [['op-communes-halo', 'circle-color'], ['op-contour', 'line-color'], ['op-contour-halo', 'line-color']]) {
        try { if (map.getLayer(id)) map.setPaintProperty(id, prop, accent) } catch { /* absente */ }
      }
    },

    accueil() {
      clearTimeout(minuteurAccueil)
      mode = 'accueil'
      minuteurAccueil = setTimeout(cycleAccueil, 1200)
    },

    // La plongée du ciel vers la commune
    plonger({ lat, lng, population }) {
      clearTimeout(minuteurAccueil)
      mode = 'plongee'
      centreCommune = { lat, lng }
      const zoom = population > 100000 ? 12.4 : population > 20000 ? 13.2 : population > 5000 ? 13.8 : 14.4
      map.flyTo({ center: [lng, lat], zoom, pitch: 50, bearing: -14, duration: doux() ? 5600 : 0, curve: 1.6, essential: true })
    },

    dessinerContour(geometrie) {
      const poser = () => {
        /* Hors de la commune, la carte passe sous un voile : la commune reste
         * en pleine lumière, ses projets ne disputent plus rien au fond */
        poserSource(map, 'op-voile', horsDe(geometrie))
        poserCouche(map, { id: 'op-voile', type: 'fill', source: 'op-voile', paint: { 'fill-color': couleurDeLaCharte('--background'), 'fill-opacity': 0, 'fill-opacity-transition': { duration: doux() ? 2200 : 0, delay: doux() ? 1200 : 0 } } })
        requestAnimationFrame(() => { try { map.setPaintProperty('op-voile', 'fill-opacity', VOILE) } catch { /* retiré */ } })
        poserSource(map, 'op-contour', { type: 'Feature', geometry: geometrie, properties: {} }, { lineMetrics: true })
        poserCouche(map, { id: 'op-contour-halo', type: 'line', source: 'op-contour', paint: { 'line-color': accent, 'line-width': 14, 'line-blur': 12, 'line-opacity': 0.3 } })
        poserCouche(map, { id: 'op-contour', type: 'line', source: 'op-contour', paint: { 'line-color': accent, 'line-width': 2, 'line-opacity': 0.95 } })
        arreterContour()
        arreterContour = dessinerLigne(map, 'op-contour', accent, { duree: 3200, sansAnimation: !doux() })
      }
      // `isStyleLoaded` attend aussi les tuiles, et `idle` ne vient jamais tant que la scène respire
      stylePret ? poser() : map.once('style.load', poser)
    },

    /* La mairie, telle que l'annuaire la situe : le sonar et les arcs en
     * partent (le centre géométrique tombe souvent dans un champ), et la
     * caméra s'y recale tant qu'aucun projet n'est posé */
    poserMairie({ lat, lng }) {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
      origine = { lat, lng }
      reperes.deplacerSonar([lng, lat])
      if (projets.length) return
      if (map.isMoving()) { recentrageEnAttente = true; return }
      recentrerSurMairie()
    },

    sonar(actif) {
      const depart = origine || centreCommune
      if (actif && depart) reperes.sonar([depart.lng, depart.lat])
      else if (!actif) reperes.sonar(null)
    },

    // Une source lue : un arc converge vers la mairie, ou vers la punaise du projet qu'elle atteste
    source(nature, cible) {
      const depart = origine || centreCommune
      if (!depart || !doux()) return
      const vers = cible && Number.isFinite(cible.lng) ? [cible.lng, cible.lat] : [depart.lng, depart.lat]
      const angle = Math.random() * 2 * Math.PI
      const distance = 0.02 + Math.random() * 0.025
      try { tracerArc(COULEURS_SOURCES[nature] || accent, [vers[0] + distance * Math.cos(angle), vers[1] + distance * 0.72 * Math.sin(angle)], vers) } catch { /* style occupé */ }
    },

    orbite(actif) {
      if (actif) mode = 'orbite'
      else if (mode === 'orbite') mode = 'plongee'
    },

    /** La position à l'écran d'un point, pour y faire voler une carte de la main. */
    positionEcran({ lng, lat }) {
      if (!Number.isFinite(lng)) return null
      try {
        const p = map.project([lng, lat])
        const r = conteneur.getBoundingClientRect()
        return { x: r.left + p.x, y: r.top + p.y }
      } catch { return null }
    },

    // Un projet localisé : il sort de terre, sa punaise se pose, la caméra recadre
    poserProjet({ lat, lng, geometry, title, recadrer = true, etiquetteMs = 6000 }) {
      projets.push([lng, lat])
      try {
        if (geometry && geometry.type !== 'Point') leverEmprise(geometry)
        else leverFaisceau(lng, lat)
      } catch { /* la punaise suffit */ }
      reperes.punaise([lng, lat], title, { accent, etiquetteMs })
      if (recadrer) reframe()
    },

    poserPhoto(lat, lng, url, options) { reperes.photo([lng, lat], url, options) },

    /* Un cadrage unique sur des points connus d'avance (rejeu d'une carte déjà
     * prête) : le vol calculé en Mercator, puis la correction une fois posé */
    cadrer(points, duree = 2400) {
      if (!points?.length) return
      recadrageEnAttente = false
      recentrageEnAttente = false
      mode = 'plongee'
      const j = ++jeton
      const coords = coeurDesPoints(points.map((p) => [p.lng, p.lat]))
      const cible = coords.length === 1
        ? { center: coords[0], zoom: 15 }
        : vueMercator(coords, conteneur.clientWidth, conteneur.clientHeight, zoneLibre, 15.4)
      map.flyTo({ ...cible, pitch: 40, bearing: 0, duration: doux() ? duree : 0, curve: 1.3, freezeElevation: true, essential: true })
      if (!doux()) return
      map.once('moveend', () => {
        if (j !== jeton) return
        passerAPlat()
        // La projection change à l'image suivante : on mesure après elle
        requestAnimationFrame(() => requestAnimationFrame(() => { try { corrigerCadre(coords, 15.4, 3, j) } catch { /* carte détruite */ } }))
      })
    },

    /* Le survol final : la caméra plonge sur les projets les plus parlants,
     * l'un après l'autre, puis remonte en vue d'ensemble */
    survol(points, { surProjet, surFin, pas = 4600, vol = 3200, fin = 2600, zoom = 16.2, pitch = 62 } = {}) {
      if (!points?.length || !doux()) { this.ensemble(); surFin?.(); return }
      mode = 'plongee'
      const j = ++jeton
      const etapes = points.slice(0, 3)
      let i = 0
      const suivant = () => {
        if (j !== jeton) return
        if (i >= etapes.length) {
          surProjet?.(null)
          this.ensemble()
          setTimeout(() => { if (j === jeton) surFin?.() }, fin)
          return
        }
        const p = etapes[i]
        surProjet?.(p)
        map.flyTo({ center: [p.lng, p.lat], zoom, pitch, bearing: (i * 47) % 360, duration: vol, curve: 1.5, essential: true })
        i++
        setTimeout(suivant, pas)
      }
      suivant()
    },

    arreterSurvol() { jeton++ },

    /* La vue d'ensemble de fin, à plat : `fitBounds` cadre comme si la caméra
     * était à plat, puis incline, et la vue dérivait vers le haut */
    ensemble() {
      reperes.reduirePhotos()
      if (!projets.length) return
      recadrageEnAttente = false
      recentrageEnAttente = false
      mode = 'plongee'
      if (projets.length === 1) {
        map.easeTo({ center: projets[0], zoom: 14.6, pitch: 30, bearing: 0, duration: doux() ? 2400 : 0, essential: true })
        return
      }
      map.fitBounds(boiteDe(projets), { padding: zoneLibre, pitch: 30, bearing: 0, maxZoom: 15, duration: doux() ? 2800 : 0, essential: true })
    },

    // Retour à l'accueil : la scène se vide et la caméra remonte sur la France
    remettre() {
      jeton++
      reperes.vider()
      arreterContour()
      for (const c of calques) retirer(c.ids, c.source)
      calques.length = 0
      retirer(['op-contour', 'op-contour-halo'], 'op-contour')
      retirer(['op-voile'], 'op-voile')
      projets = []
      centreCommune = null
      origine = null
      recadrageEnAttente = false
      recentrageEnAttente = false
      if (aPlat) {
        aPlat = false
        try { map.setProjection({ type: 'globe' }) } catch { /* projection inchangée */ }
      }
      this.changerAccent(null)
      map.flyTo({ ...FRANCE_A, duration: doux() ? 3000 : 0, essential: true })
      this.accueil()
    },

    detruire() {
      clearTimeout(minuteurAccueil)
      cancelAnimationFrame(image)
      arreterContour()
      map.remove()
    },
  }
}

// MapLibre refuse deux arrêts au même endroit d'un dégradé
function dedoublonner(arrets) {
  const sortie = []
  let dernier = -1
  for (let i = 0; i < arrets.length; i += 2) {
    const position = Math.min(1, Math.max(dernier + 0.00001, arrets[i]))
    if (position > 1 || position <= dernier) continue
    sortie.push(position, arrets[i + 1])
    dernier = position
  }
  return sortie
}
