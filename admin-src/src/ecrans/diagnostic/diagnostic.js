import { monterEcran } from '@/lib/monter.js'
import EcranDiagnostic from './EcranDiagnostic.vue'

// Entrée chargée par l'administration (admin/app.js). L'écran prend toute la
// page, sans marges ni largeur maximale : la carte va jusqu'aux bords.
export function monter(conteneur, contexte) {
  conteneur.classList.add('adm-main__inner--plein')
  const demonter = monterEcran(EcranDiagnostic, conteneur, contexte)
  return () => {
    demonter()
    conteneur.classList.remove('adm-main__inner--plein')
  }
}
