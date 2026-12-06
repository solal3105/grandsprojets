/* La tablette du stand : le plein écran, l'écran qui reste allumé, et le calme (depuis combien de
 * temps personne n'a touché l'écran). Les trois écrans du stand les prennent ici : la vidéo et la
 * roue (site, par l'alias `@admin`), l'écran des communes (carte, par le même alias). Chacun
 * garde ses propres règles (délais, ce qui se referme) ; le geste et le navigateur sont ici. */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const GESTES = ['pointerdown', 'keydown', 'wheel', 'touchstart']
// Ceux qui valent permission aux yeux du navigateur : appuyer à la souris, lever le doigt, une touche
const ACTIVATIONS = ['pointerdown', 'pointerup', 'keydown']
const ECOUTE = { passive: true, capture: true }

/** L'écran reste allumé : sur un stand, une tablette en veille ne montre rien. Le navigateur lâche
 * le verrou quand la page passe en arrière-plan ; il se reprend à son retour. Safari ne l'accorde
 * que dans un geste du visiteur : tant que l'écran n'est pas tenu, chaque geste le redemande. */
export function useEcranAllume() {
  let verrou = null
  let enCours = false
  const tenu = () => verrou && !verrou.released
  async function prendre() {
    if (enCours || document.visibilityState !== 'visible' || !navigator.wakeLock || tenu()) return
    enCours = true
    try {
      verrou = await navigator.wakeLock.request('screen')
    } catch { /* refusé : le prochain geste réessaiera, sinon la tablette gère sa mise en veille */ }
    enCours = false
  }
  onMounted(() => {
    document.addEventListener('visibilitychange', prendre)
    ACTIVATIONS.forEach((g) => window.addEventListener(g, prendre, ECOUTE))
    prendre()
  })
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', prendre)
    ACTIVATIONS.forEach((g) => window.removeEventListener(g, prendre, ECOUTE))
    verrou?.release?.().catch(() => {})
  })
}

/** Le plein écran de la page entière : `possible`, `plein`, et les gestes qui y entrent et en
 * sortent. Safari des anciens iPad ne connaît que les noms préfixés `webkit`. Le navigateur ne
 * l'accorde que dans un geste du visiteur. */
export function usePleinEcran() {
  const possible = ref(false)
  const plein = ref(false)
  const suivre = () => { plein.value = Boolean(document.fullscreenElement || document.webkitFullscreenElement) }

  async function entrer() {
    const page = document.documentElement
    try {
      if (page.requestFullscreen) await page.requestFullscreen({ navigationUI: 'hide' })
      else page.webkitRequestFullscreen?.()
    } catch { /* refusé hors d'un geste : le prochain geste réessaiera */ }
  }
  async function sortir() {
    try {
      if (document.exitFullscreen) await document.exitFullscreen()
      else document.webkitExitFullscreen?.()
    } catch { /* déjà sorti */ }
  }
  const basculer = () => (plein.value ? sortir() : entrer())

  onMounted(() => {
    possible.value = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled)
    suivre()
    document.addEventListener('fullscreenchange', suivre)
    document.addEventListener('webkitfullscreenchange', suivre)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', suivre)
    document.removeEventListener('webkitfullscreenchange', suivre)
  })
  return { possible, plein, entrer, sortir, basculer }
}

/**
 * Le calme : depuis combien de secondes personne n'a touché l'écran. Chaque geste sur la page
 * compte, et ceux d'un cadre de même origine une fois branché (`brancher`).
 * @param {object} [options]
 * @param {() => void} [options.surGeste] - prévenu de chaque geste
 * @param {() => void} [options.chaqueSeconde] - appelé une fois par seconde, pour décider
 */
export function useCalme({ surGeste = () => {}, chaqueSeconde = () => {} } = {}) {
  // Secondes avant que le délai demandé à `ecoule` soit atteint, montrées dans un rappel (0 : rien)
  const rappel = ref(0)
  let dernierGeste = Date.now()
  const calme = () => (Date.now() - dernierGeste) / 1000

  function toucher() {
    dernierGeste = Date.now()
    rappel.value = 0
    surGeste()
  }
  /** Vrai une fois `delai` secondes de calme passées ; le rappel compte les `prevenir` dernières. */
  function ecoule(delai, prevenir = 0) {
    const reste = delai - calme()
    rappel.value = reste > 0 && reste <= prevenir ? Math.ceil(reste) : 0
    return reste <= 0
  }
  /** Les gestes faits dans un cadre de même origine comptent aussi. */
  function brancher(doc) {
    try {
      GESTES.forEach((g) => doc.addEventListener(g, toucher, ECOUTE))
    } catch { /* document inaccessible : le calme se compte sans lui */ }
  }

  let minuteur = null
  onMounted(() => {
    GESTES.forEach((g) => window.addEventListener(g, toucher, ECOUTE))
    minuteur = setInterval(chaqueSeconde, 1000)
  })
  onBeforeUnmount(() => {
    clearInterval(minuteur)
    GESTES.forEach((g) => window.removeEventListener(g, toucher, ECOUTE))
  })
  return { rappel, calme, toucher, ecoule, brancher }
}
