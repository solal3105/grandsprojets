import { monterEcran } from '@/lib/monter.js'
import ContributionsEcran from './ContributionsEcran.vue'

export function monter(conteneur, contexte) {
  return monterEcran(ContributionsEcran, conteneur, contexte)
}
