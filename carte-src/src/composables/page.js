/* Ce que la page de la carte partage avec ses vues : l'espace, le module
 * ouvert, l'écran, et les gestes communs. Ce qu'on regarde (un projet, un
 * chantier, un signalement) est dans la requête de l'adresse : elle se
 * partage, et le retour de l'appareil referme ce qu'on a ouvert. */
import { onKeyStroke } from '@vueuse/core'
import { computed, inject, provide, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const CLE = Symbol('page')

/**
 * @param {object} page - { espace, telephone, deplier(niveau), marges }
 */
export function fournirPage(page) {
  provide(CLE, page)
  return page
}

export const usePage = () => inject(CLE)

/**
 * L'élément ouvert dans la requête (`?projet=…`, ou l'étape `?signaler=2`),
 * et les gestes pour l'ouvrir, revenir à une valeur d'avant ou le refermer.
 */
export function useChoix(nom) {
  const route = useRoute()
  const router = useRouter()
  const valeurDe = (requete) => (requete[nom] == null ? null : String(requete[nom]))
  const valeur = computed(() => valeurDe(route.query))

  // Refermé, de quelque façon que ce soit : le clavier revient là d'où on l'avait ouvert
  let origine = null
  watch(valeur, (v) => {
    if (v != null || !origine) return
    if (origine.isConnected) origine.focus()
    origine = null
  }, { flush: 'post' })

  const ouvrir = (v) => {
    if (valeur.value == null && document.activeElement !== document.body) origine = document.activeElement
    return router.push({ query: { ...route.query, [nom]: String(v) } })
  }

  /* Revient à la valeur `v` (null : referme). Quand l'entrée précédente de
   * l'historique y mène, comme le bouton retour de l'appareil ; sinon (une
   * adresse ouverte telle quelle), en remplaçant celle-ci. */
  const revenir = (v) => {
    const cible = v == null ? null : String(v)
    if (valeur.value === cible) return
    const precedent = window.history.state?.back
    const avant = precedent ? router.resolve(precedent) : null
    if (avant && avant.path === route.path && valeurDe(avant.query) === cible) return router.back()
    const requete = { ...route.query, [nom]: cible }
    if (cible == null) delete requete[nom]
    return router.replace({ query: requete })
  }

  return { valeur, ouvrir, revenir, fermer: () => revenir(null) }
}

/**
 * Échap fait `action` (refermer, revenir d'une étape), sauf depuis un champ
 * de saisie, ou quand une boîte ou une liste ouverte par-dessus le prend.
 */
export function useEchap(action) {
  onKeyStroke('Escape', (e) => {
    if (e.defaultPrevented || e.target?.closest?.('input, textarea, select, [contenteditable], [role="dialog"], [role="listbox"], [role="menu"]')) return
    e.preventDefault()
    action()
  })
}
