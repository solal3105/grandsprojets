/* Téléphone ou ordinateur : le panneau devient un tiroir sous 768 px. */
import { useMediaQuery, usePreferredReducedMotion } from '@vueuse/core'
import { computed } from 'vue'

export const useTelephone = () => useMediaQuery('(max-width: 767px)')

/** Le visiteur a-t-il demandé moins d'animations ? */
export function useSansAnimation() {
  const preference = usePreferredReducedMotion()
  return computed(() => preference.value === 'reduce')
}
