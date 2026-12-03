import { nomLisible } from '@/lib/texte.js'

/* Les gestes sur un projet, avec le vrai résultat de la base : le service
 * rend { error } ou { success: false } au lieu de lever une erreur, on la
 * lève ici pour que l'écran ne dise jamais « fait » quand rien n'a changé. */

const message = (e) => e?.message || (typeof e === 'string' ? e : 'erreur inconnue')

/**
 * Publier, retirer de la carte, supprimer : les mêmes gestes depuis la liste
 * et depuis la fiche, avec la même confirmation et les mêmes messages. Chaque
 * geste rend true s'il a abouti.
 */
export function gestesProjet({ api, toast, confirm }) {
  return {
    async publier(projet, publier) {
      try {
        const r = await api.approveContribution(projet.id, publier)
        if (r?.error) throw new Error(message(r.error))
        toast(publier ? 'Projet publié sur la carte' : 'Projet retiré de la carte', publier ? 'success' : 'warning')
        return true
      } catch (e) {
        toast(publier ? `Le projet n'a pas pu être publié : ${message(e)}` : `Le projet n'a pas pu être retiré de la carte : ${message(e)}`, 'error')
        return false
      }
    },
    async supprimer(projet) {
      const oui = await confirm({
        title: 'Supprimer ce projet ?',
        message: `« ${projet.project_name || 'Sans nom'} » sera supprimé définitivement, avec son image, son tracé, son article et ses documents.`,
        confirmLabel: 'Supprimer',
        danger: true,
      })
      if (!oui) return false
      try {
        const r = await api.deleteContribution(projet.id)
        if (r?.success === false) throw new Error(message(r.error))
        toast('Projet supprimé', 'success')
        return true
      } catch (e) {
        toast(`Le projet n'a pas pu être supprimé : ${message(e)}`, 'error')
        return false
      }
    },
  }
}

/** L'adresse et le nom lisible de chaque membre de l'équipe, pour dire qui a
 * proposé un projet : lus une fois par espace, et seulement par un
 * administrateur (un contributeur ne lit pas les comptes de l'équipe). */
const equipes = new Map()
export function auteursEspace(api, store) {
  if (!store.isAdmin) return Promise.resolve(new Map())
  if (!equipes.has(store.city)) {
    equipes.set(store.city, api.getUsers()
      .then((comptes) => new Map(comptes.map((c) => [c.id, c.email])))
      .catch(() => new Map()))
  }
  return equipes.get(store.city)
}

/** Qui a proposé le projet, pour la ligne qui le décrit : « vous », un nom, ou rien. */
export function auteur(projet, store, equipe) {
  if (!projet?.created_by) return ''
  if (projet.created_by === store.user?.id) return 'vous'
  return nomLisible(equipe?.get(projet.created_by))
}

/** Un compte peut modifier ou supprimer un projet s'il est admin de l'espace ou s'il en est l'auteur. */
export function peutModifier(store, projet) {
  return store.isAdmin || (!!projet?.created_by && projet.created_by === store.user?.id)
}

/** L'adresse publique de la fiche, quand la base a calculé ses morceaux. */
export function adresseFiche(projet) {
  if (!projet?.ville || !projet.category_slug || !projet.slug) return null
  return `/fiche/${encodeURIComponent(projet.ville)}/${encodeURIComponent(projet.category_slug)}/${encodeURIComponent(projet.slug)}`
}

// Les données de l'espace dont la fiche et le formulaire ont besoin pour leurs
// cartes, lues une fois par espace et par visite de l'écran
const espaces = new Map()
export function donneesEspace(api, ville) {
  if (!espaces.has(ville)) {
    espaces.set(ville, Promise.all([
      api.getBranding().catch(() => null),
      api.getBasemaps().catch(() => []),
    ]).then(([marque, fonds]) => ({ marque, fonds })))
  }
  return espaces.get(ville)
}

/** Le centre et le zoom de l'espace, ceux de sa carte publique. */
export function vueEspace(marque) {
  return {
    centre: [parseFloat(marque?.center_lng) || 4.835, parseFloat(marque?.center_lat) || 45.764],
    zoom: parseFloat(marque?.zoom) || 12,
  }
}
