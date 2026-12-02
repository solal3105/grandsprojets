import UtilisateursEcran from './UtilisateursEcran.vue'
import { monterEcran } from '@console/lib/monter.js'

// Entrée chargée par la console (admin/app.js) : monte l'écran et rend sa fonction de démontage.
export function monter(conteneur, contexte) {
  return monterEcran(UtilisateursEcran, conteneur, contexte)
}
