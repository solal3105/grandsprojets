/* L'entrée des éléments d'une page : chacun sort du flou en montant un peu,
 * l'un après l'autre. Rien ne bouge pour qui a demandé moins d'animations. */
import { useSansAnimation } from '@/composables/ecran.js'

const SORTIE = [0.16, 1, 0.3, 1]

export function useEntree({ pas = 0.06, depart = 0.05 } = {}) {
  const sansAnimation = useSansAnimation()
  /** Les propriétés motion-v du rang-ième élément à entrer. Sans flou
   * (`flou: false`) pour un élément qui contient du verre : un filtre resté
   * sur un parent, même nul, empêche le verre de flouter ce qu'il recouvre. */
  return (rang = 0, { flou = true } = {}) => (sansAnimation.value ? {} : {
    initial: { opacity: 0, y: 14, ...(flou && { filter: 'blur(8px)' }) },
    animate: { opacity: 1, y: 0, ...(flou && { filter: 'blur(0px)' }) },
    transition: { duration: 0.6, ease: SORTIE, delay: depart + rang * pas },
  })
}
