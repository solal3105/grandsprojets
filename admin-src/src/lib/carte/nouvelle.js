/* Une carte, partout : Mapbox GL, le fond choisi (fonds.js), les commandes en
 * français et les repères dessinés à la demande (pictos.js). Toutes les cartes
 * de l'administration et des pages publiques passent par ici, et changent de
 * fond par changerFond (fond-pose.js). Ce fichier amène le moteur, de loin le
 * plus gros de nos pages : une page publique ne l'importe qu'à part
 * (chargerMoteur de carte-src), pour s'afficher sans l'attendre. */
// La version classique : son travailleur est fabriqué dans la page, ce que tous
// les navigateurs savent faire, Safari compris
import mapboxgl from 'mapbox-gl'
import { configDe, noterFond, styleDe } from './fond-pose.js'
import { MOTS_DES_GESTES } from './outils.js'
import { brancherPictos } from './pictos.js'

// Le jeton public du compte Mapbox d'Open Projets, posé à la construction
// (VITE_MAPBOX_TOKEN, jeton-mapbox.mjs). Il est fait pour être lu dans la
// page : le compte ne l'accepte que depuis nos adresses.
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

export { mapboxgl }

/** Les mots des commandes et des gestes, en français. */
export const LOCALE = {
  'Map.Title': 'Carte interactive',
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
  noterFond(map, fond)
  brancherPictos(map)
  return map
}
