/* Une carte de l'administration : MapLibre, le fond choisi (fonds.js), les
 * commandes en français et les repères dessinés à la demande (pictos.js).
 * Toutes les cartes des pages passent par ici ; le fond se change par
 * changerFond, qui garde nos couches (préfixe « op- », outils.js). */
import maplibregl from 'maplibre-gl'
import { styleDuFond } from './fonds.js'
import { garderNosCouches } from './outils.js'
import { brancherPictos } from './pictos.js'

export { maplibregl }

const FR = {
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl et la molette pour zoomer',
  'CooperativeGesturesHandler.MacHelpText': '⌘ et la molette pour zoomer',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'NavigationControl.ResetBearing': 'Remettre le nord en haut',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
}

/**
 * Crée la carte sur le fond donné. `navigation` place les boutons de zoom
 * (false : aucun), `boussole` y ajoute le nord ; le reste va à MapLibre.
 * Rejette quand le navigateur ne sait pas dessiner la carte (WebGL).
 */
export async function nouvelleCarte(conteneur, fond, { navigation = 'bottom-right', boussole = false, ...options } = {}) {
  const map = new maplibregl.Map({
    container: conteneur,
    style: await styleDuFond(fond),
    attributionControl: { compact: true },
    locale: FR,
    fadeDuration: 200,
    ...options,
  })
  brancherPictos(map)
  if (navigation) map.addControl(new maplibregl.NavigationControl({ showCompass: boussole, visualizePitch: boussole }), navigation)
  return map
}

/** Passe la carte sur un autre fond ; nos couches et nos sources restent. */
export async function changerFond(map, fond) {
  const style = await styleDuFond(fond)
  if (map.style) map.setStyle(style, { transformStyle: garderNosCouches })
}

/** La personne a demandé moins d'animations : les tracés paraissent d'un coup. */
export const sansAnimation = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
