import { monterEcran } from '@/lib/monter.js'
import VillesEcran from './VillesEcran.vue'

// Entrée chargée par l'administration (admin/app.js) : monte l'écran et rend sa fonction de démontage
export function monter(conteneur, contexte) {
  return monterEcran(VillesEcran, conteneur, contexte)
}
