/* La session du visiteur, celle de la connexion et de l'administration (même
 * client, même clé) : rien de la carte n'en dépend, elle n'ouvre que le
 * chemin vers l'administration. Elle peut arriver après le démarrage, quand
 * Phaos l'ouvre dans son cadre : l'écran la suit. */
import { shallowRef } from 'vue'
import { client } from '@/lib/donnees/client.js'

const session = shallowRef(null)
let suivie = false

function suivre() {
  if (suivie) return
  suivie = true
  try {
    client().auth.onAuthStateChange((_, s) => { session.value = s?.user ? s : null })
  } catch { /* sans client, le visiteur reste anonyme */ }
}

export function useSession() {
  suivre()
  async function deconnecter() {
    await window.AuthModule?.signOut?.()
    window.OPAnalytics?.reset?.()
    session.value = null
  }
  return { session, deconnecter }
}

/** Ouvre une page de compte (connexion, administration) : sur place sur notre
 * site et dans Phaos, dans un nouvel onglet quand la carte est intégrée ailleurs. */
export function ouvrirPageCompte(chemin) {
  if (window.SecurityUtils?.openAccountPage) window.SecurityUtils.openAccountPage(chemin)
  else window.location.assign(chemin)
}
