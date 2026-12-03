import { monterEcran } from '@/lib/monter.js'
import ReferencementEcran from './ReferencementEcran.vue'

// Entrée chargée par l'administration (admin/app.js) : monte l'écran et rend sa fonction de démontage
export function monter(conteneur, contexte) {
  return monterEcran(ReferencementEcran, conteneur, contexte)
}
