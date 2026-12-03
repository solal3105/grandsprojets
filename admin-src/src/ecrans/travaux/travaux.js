import { monterEcran } from '@/lib/monter.js'
import TravauxEcran from './TravauxEcran.vue'

// Entrée chargée par l'administration (admin/app.js) : monte l'écran et rend sa fonction de démontage
export function monter(conteneur, contexte) {
  return monterEcran(TravauxEcran, conteneur, contexte)
}
