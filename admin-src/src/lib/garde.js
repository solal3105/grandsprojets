import { onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { confirm } from './messages.js'

/**
 * Garde un formulaire tant qu'il a des changements à enregistrer
 * (`aGarder()` rend true) : quitter la page par un lien, le menu ou le retour
 * du navigateur demande confirmation, fermer l'onglet aussi (le navigateur
 * pose alors sa propre question).
 */
export function useGardeDepart(aGarder, question) {
  const garde = async () => !aGarder() || confirm({ confirmLabel: 'Quitter', danger: true, ...question })
  onBeforeRouteLeave(garde)
  onBeforeRouteUpdate(garde)

  const avantDeFermer = (e) => {
    if (!aGarder()) return
    e.preventDefault()
    e.returnValue = ''
  }
  window.addEventListener('beforeunload', avantDeFermer)
  onBeforeUnmount(() => window.removeEventListener('beforeunload', avantDeFermer))
}
