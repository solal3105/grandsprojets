import { useMediaQuery } from '@vueuse/core'

// Vrai quand le visiteur a demandé à son système de limiter les animations :
// chaque composant animé s'affiche alors directement dans son état final.
export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
