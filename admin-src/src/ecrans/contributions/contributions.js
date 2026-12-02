import { monterEcran } from '@console/lib/monter.js'
import ContributionsEcran from './ContributionsEcran.vue'

export function monter(conteneur, contexte) {
  return monterEcran(ContributionsEcran, conteneur, contexte)
}
