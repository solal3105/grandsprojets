/* L'entrée des éléments d'une page : chacun sort du flou en montant un peu,
 * l'un après l'autre. Rien ne bouge pour qui a demandé moins d'animations. */
import { useSansAnimation } from '@/composables/ecran.js'

const SORTIE = [0.16, 1, 0.3, 1]

export function useEntree({ pas = 0.06, depart = 0.05 } = {}) {
  const sansAnimation = useSansAnimation()
  /** Les propriétés motion-v du rang-ième élément à entrer. */
  return (rang = 0) => (sansAnimation.value ? {} : {
    initial: { opacity: 0, y: 14, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, ease: SORTIE, delay: depart + rang * pas },
  })
}
