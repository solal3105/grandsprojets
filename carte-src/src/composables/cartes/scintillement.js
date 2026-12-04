/* Sur la France vue du ciel, une commune s'allume de temps en temps, son nom à
 * côté : une seule à la fois, tirée au sort parmi celles que `accepte` laisse
 * passer à cet instant. Rien ne s'allume pour qui a demandé moins
 * d'animations, ni quand la page est cachée. */
import { onBeforeUnmount, ref, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'

/**
 * @param {import('vue').Ref<object[]>} communes - les communes à allumer
 * @param {import('vue').Ref<boolean>} actif - faux tant que la France n'est pas montrée
 * @param {(commune: object) => boolean} [accepte] - lu à chaque tirage
 */
export function useScintillement(communes, actif, accepte = () => true) {
  const allumee = ref('')
  const sansAnimation = useSansAnimation()
  let minuteur = 0

  function pas() {
    const liste = document.hidden ? [] : communes.value.filter(accepte)
    allumee.value = liste.length ? liste[Math.floor(Math.random() * liste.length)].slug : ''
    minuteur = setTimeout(pas, 2400)
  }

  watch([actif, sansAnimation, () => communes.value.length], ([oui, immobile]) => {
    clearTimeout(minuteur)
    allumee.value = ''
    if (oui && !immobile) minuteur = setTimeout(pas, 900)
  }, { immediate: true })
  onBeforeUnmount(() => clearTimeout(minuteur))

  return allumee
}
