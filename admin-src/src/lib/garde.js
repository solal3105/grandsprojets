import { onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { confirm } from './messages.js'

// Les gardes des formulaires montés, que consulte un départ sans changement d'adresse
const gardes = new Set()

/**
 * Garde un formulaire tant qu'il a des changements à enregistrer
 * (`aGarder()` rend true) : quitter la page par un lien, le menu, le retour
 * du navigateur ou un changement d'espace demande confirmation, fermer
 * l'onglet aussi (le navigateur pose alors sa propre question).
 */
export function useGardeDepart(aGarder, question) {
  const garde = async () => !aGarder() || confirm({ confirmLabel: 'Quitter', danger: true, ...question })
  onBeforeRouteLeave(garde)
  onBeforeRouteUpdate(garde)
  gardes.add(garde)

  const avantDeFermer = (e) => {
    if (!aGarder()) return
    e.preventDefault()
    e.returnValue = ''
  }
  window.addEventListener('beforeunload', avantDeFermer)
  onBeforeUnmount(() => {
    gardes.delete(garde)
    window.removeEventListener('beforeunload', avantDeFermer)
  })
}

/**
 * Quitter la page sans changer d'adresse (changer d'espace la remonte sur le
 * nouvel espace) : chaque formulaire gardé demande confirmation. Rend true si
 * l'on peut partir.
 */
export async function departPermis() {
  for (const garde of gardes) if (!await garde()) return false
  return true
}
