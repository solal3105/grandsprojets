import { monterEcran } from '@/lib/monter.js'
import CadreAdministration from './CadreAdministration.vue'

export { toast, confirm } from './affichage.js'

/** Monte le cadre de l'administration (menu latéral, barre du téléphone, messages, confirmation). */
export function monter(conteneur, contexte) {
  const demonter = monterEcran(CadreAdministration, conteneur, contexte)
  const suivi = garderLisible(conteneur.lastElementChild)
  return () => { suivi.disconnect(); demonter() }
}

/* Un panneau ou un dialogue ouvert par une page cache le reste du document
 * aux lecteurs d'écran (aria-hidden posé par reka-ui sur l'hôte du cadre,
 * marqué data-aria-hidden). Le cadre porte aussi les messages et la
 * confirmation de toutes les pages : il reste lisible, et seul son menu
 * est mis hors d'atteinte le temps que la page le demande. */
function garderLisible(hote) {
  const suivre = () => {
    if (hote.getAttribute('aria-hidden') === 'true') hote.removeAttribute('aria-hidden')
    hote.shadowRoot?.querySelector('[data-slot="sidebar-wrapper"]')?.toggleAttribute('inert', hote.hasAttribute('data-aria-hidden'))
  }
  const observateur = new MutationObserver(suivre)
  observateur.observe(hote, { attributes: true, attributeFilter: ['aria-hidden', 'data-aria-hidden'] })
  return observateur
}
