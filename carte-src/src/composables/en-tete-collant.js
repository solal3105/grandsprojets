/* L'en-tête collant d'une liste (sa recherche et ses filtres) : il reste en haut
 * tant qu'il laisse à la liste au moins la place qu'il prend. Dans une fenêtre
 * très basse (le zoom du navigateur à 400 %), il défile avec la page au lieu de
 * la couvrir. Collé, la page garde sa hauteur au défilement (scroll-padding) :
 * ce qu'on atteint au clavier ne passe pas dessous (WCAG 2.4.11). */
import { useElementSize, useWindowSize } from '@vueuse/core'
import { computed, onBeforeUnmount, watchEffect } from 'vue'

export function useEnTeteCollant(entete) {
  const { height: fenetre } = useWindowSize()
  const { height } = useElementSize(entete, undefined, { box: 'border-box' })
  const collant = computed(() => height.value * 2 <= fenetre.value)
  const page = document.documentElement
  watchEffect(() => { page.style.scrollPaddingTop = collant.value ? `${height.value}px` : '' })
  onBeforeUnmount(() => { page.style.scrollPaddingTop = '' })
  return collant
}
