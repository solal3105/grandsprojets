import { computed } from 'vue'
import { useReducedMotion } from './useReducedMotion.js'

// Le prérendu tourne dans un navigateur piloté : il écrit chaque page dans son
// état final, pour que le HTML servi montre tout son texte avant le moindre script.
const prerendu = typeof navigator !== 'undefined' && navigator.webdriver === true

// Vrai jusqu'à l'affichage de la première page. Le haut de cette page a déjà
// été peint depuis le HTML prérendu : l'effacer pour le faire réapparaître
// ferait clignoter l'écran et retarderait d'autant son affichage.
let premiereVue = true
export const finPremiereVue = () => { premiereVue = false }

// Vrai quand l'apparition doit se jouer. `ouverture` désigne le haut d'une
// page : il ne s'anime qu'en arrivant d'une autre page du site.
export function useApparition({ ouverture = false } = {}) {
  const reduit = useReducedMotion()
  const figee = prerendu || (ouverture && premiereVue)
  return computed(() => !figee && !reduit.value)
}
