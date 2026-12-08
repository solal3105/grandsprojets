/* Une carte, partout : Mapbox GL, le fond choisi (fonds.js), les commandes en
 * français et les repères dessinés à la demande (pictos.js). Toutes les cartes
 * de l'administration et des pages publiques passent par ici. Le fond se change
 * par changerFond : un plan Mapbox se règle sans recharger la carte, un autre
 * fond recharge le style et nos couches (préfixe « op- ») sont reposées, sauf
 * celles que la page retire pendant qu'il se charge (retirerCouches). */
// La version classique : son travailleur est fabriqué dans la page, ce que tous
// les navigateurs savent faire, Safari compris
import mapboxgl from 'mapbox-gl'
import { MOTS_DES_GESTES, poserCouche, stylePose } from './outils.js'
import { brancherPictos } from './pictos.js'

// Le jeton public du compte Mapbox d'Open Projets, posé à la construction
// (VITE_MAPBOX_TOKEN, jeton-mapbox.mjs). Il est fait pour être lu dans la
// page : le compte ne l'accepte que depuis nos adresses.
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

export { mapboxgl }

/** Les polices que Mapbox sert pour nos étiquettes. */
export const POLICE = ['DIN Pro Bold']
const GLYPHES = 'mapbox://fonts/mapbox/{fontstack}/{range}.pbf'

/** Les mots des commandes et des gestes, en français. */
export const LOCALE = {
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'NavigationControl.ResetBearing': 'Remettre le nord en haut',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
  'AttributionControl.MapFeedback': 'Signaler une erreur de la carte',
  'LogoControl.Title': 'Mapbox',
  'ScrollZoomBlocker.CtrlMessage': MOTS_DES_GESTES.ctrl,
  'ScrollZoomBlocker.CmdMessage': MOTS_DES_GESTES.cmd,
  'TouchPanBlocker.Message': MOTS_DES_GESTES.doigts,
}

/* Une carte posée dans une page qui défile : un doigt fait défiler la page,
 * deux doigts (ou Ctrl et la molette) déplacent la carte, et Mapbox le dit
 * en français (LOCALE). */
export const GESTES_DANS_LA_PAGE = { cooperativeGestures: true }

/** Le style d'un fond : l'adresse d'un style Mapbox, ou une image posée seule (photo, plan ancien). */
export function styleDe(fond) {
  if (fond.style_url?.startsWith('mapbox://')) return fond.style_url
  return {
    version: 8,
    glyphs: GLYPHES,
    sources: { fond: { type: 'raster', tiles: [fond.url], tileSize: 256, maxzoom: 19, attribution: fond.attribution || '' } },
    layers: [{ id: 'fond', type: 'raster', source: 'fond' }],
  }
}

const configDe = (fond) => ({ basemap: fond.config || {} })
const adresseDe = (fond) => fond.style_url || fond.url

// Le fond posé sur chaque carte, pour savoir si un changement de fond recharge le style
const poses = new WeakMap()

/**
 * Crée la carte sur le fond donné. `navigation` place les boutons de zoom
 * (false : aucun), `boussole` y ajoute le nord ; le reste va à Mapbox.
 * Lève quand le navigateur ne sait pas dessiner la carte (WebGL).
 */
export function nouvelleCarte(conteneur, fond, { navigation = 'bottom-right', boussole = false, ...options } = {}) {
  const map = new mapboxgl.Map({
    container: conteneur,
    style: styleDe(fond),
    config: configDe(fond),
    language: 'fr',
    locale: LOCALE,
    attributionControl: false,
    logoPosition: 'bottom-right',
    fadeDuration: 200,
    ...options,
  })
  map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right')
  if (navigation) map.addControl(new mapboxgl.NavigationControl({ showCompass: boussole, visualizePitch: boussole }), navigation)
  poses.set(map, adresseDe(fond))
  brancherPictos(map)
  return map
}

// Les cartes dont le fond se charge, avec les couches que la page a retirées
// entre-temps : le nouveau fond ne les reprend pas
const enChargement = new WeakMap()

/** Passe la carte sur un autre fond ; nos sources et nos couches restent. `apres` suit une fois le fond posé. */
export function changerFond(map, fond, apres = () => {}) {
  const adresse = adresseDe(fond)
  if (poses.get(map) === adresse && adresse.startsWith('mapbox://')) {
    map.setConfig('basemap', fond.config || {})
    apres()
    return
  }
  const style = stylePose(map)
  // Le fond d'avant se charge encore : on change une fois qu'il est posé
  if (!style) {
    map.once('style.load', () => changerFond(map, fond, apres))
    return
  }
  const retirees = new Set()
  const gardee = (id) => id.startsWith('op-') && !retirees.has(id)
  enChargement.set(map, retirees)
  poses.set(map, adresse)
  map.setStyle(styleDe(fond), { config: configDe(fond) })
  map.once('style.load', () => {
    enChargement.delete(map)
    for (const [id, source] of Object.entries(style.sources || {})) if (gardee(id) && !map.getSource(id)) map.addSource(id, source)
    // Chacune reprend sa place dans le nouveau style (étages d'un plan, ordre sur une photo)
    for (const couche of style.layers || []) if (gardee(couche.id) && !retirees.has(couche.source)) poserCouche(map, couche)
    apres()
  })
}

/** Fait `poser` dès que la carte accepte des couches : tout de suite, ou une fois le nouveau fond posé. */
export function quandFondPose(map, poser) {
  if (enChargement.has(map)) map.once('style.load', poser)
  else poser()
}

/**
 * Retire nos couches et leurs sources, les couches d'abord : Mapbox refuse de
 * retirer une source qu'une couche lit encore. Pendant qu'un fond se charge,
 * elles ne sont déjà plus sur la carte, et le nouveau fond ne les reprend pas.
 */
export function retirerCouches(map, ids) {
  const retirees = enChargement.get(map)
  if (retirees) {
    for (const id of ids) retirees.add(id)
    return
  }
  for (const id of ids) if (map.getLayer(id)) map.removeLayer(id)
  for (const id of ids) if (map.getSource(id)) map.removeSource(id)
}

/** Repose le fond de zéro, sans rien garder : la page repose ses couches à « style.load ». */
export function reposerFond(map, fond) {
  poses.set(map, adresseDe(fond))
  map.setStyle(styleDe(fond), { diff: false, config: configDe(fond) })
}

/** La personne a demandé moins d'animations : les tracés paraissent d'un coup. */
export const sansAnimation = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
