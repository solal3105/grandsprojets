/* Le fond posé sur une carte et ce qu'on y change : le remplacer en gardant nos
 * couches (préfixe « op- »), les retirer, attendre qu'il soit là. Un plan
 * Mapbox se règle sans recharger la carte ; un autre fond recharge le style et
 * nos couches sont reposées, sauf celles que la page retire pendant qu'il se
 * charge (retirerCouches). Rien ici ne charge le moteur (nouvelle.js) : un
 * écran peut s'en servir et s'afficher sans l'attendre. */
import { poserCouche, stylePose } from './outils.js'

const GLYPHES = 'mapbox://fonts/mapbox/{fontstack}/{range}.pbf'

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

/** Le réglage d'un plan Mapbox (thème, lumière, noms affichés). */
export const configDe = (fond) => ({ basemap: fond.config || {} })
const adresseDe = (fond) => fond.style_url || fond.url

// Le fond posé sur chaque carte, pour savoir si un changement de fond recharge le style
const poses = new WeakMap()

/** Retient le fond sur lequel la carte vient d'être créée (nouvelleCarte). */
export const noterFond = (map, fond) => poses.set(map, adresseDe(fond))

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
