/* Ce que la page de la carte partage avec ses vues : l'espace, le module
 * ouvert, l'écran, et les gestes communs. Ce qu'on regarde (un projet, un
 * chantier, un signalement) est dans la requête de l'adresse : elle se
 * partage, et le retour de l'appareil referme ce qu'on a ouvert. */
import { computed, inject, provide } from 'vue'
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

/** L'élément ouvert dans la requête (`?projet=…`), et les gestes pour l'ouvrir ou le refermer. */
export function useChoix(nom) {
  const route = useRoute()
  const router = useRouter()
  const valeur = computed(() => (route.query[nom] == null ? null : String(route.query[nom])))

  const ouvrir = (v) => router.push({ query: { ...route.query, [nom]: String(v) } })

  const fermer = () => {
    const requete = { ...route.query }
    delete requete[nom]
    // Ouvert depuis la liste de cette page : on y revient comme le bouton retour de l'appareil
    const precedent = window.history.state?.back
    const avant = precedent ? router.resolve(precedent) : null
    if (avant && avant.path === route.path && avant.query[nom] == null) router.back()
    else router.replace({ query: requete })
  }

  return { valeur, ouvrir, fermer }
}
