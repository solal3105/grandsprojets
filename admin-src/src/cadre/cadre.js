import { monterEcran } from '@console/lib/monter.js'
import CadreAdministration from './CadreAdministration.vue'

export { toast, confirm } from './affichage.js'

/** Monte le cadre de l'administration (menu latéral, barre du téléphone, messages, confirmation). */
export function monter(conteneur, contexte) {
  return monterEcran(CadreAdministration, conteneur, contexte)
}
