import { reactive } from 'vue'

/* Les réglages de la liste des projets (onglet d'état, recherche, catégorie,
 * tri, page), gardés pour la session et par espace : en revenant d'une fiche
 * ou d'une modification, l'agent retrouve la liste comme il l'avait laissée. */
const etats = new Map()

export function etatListe(ville) {
  if (!etats.has(ville)) {
    etats.set(ville, reactive({ statut: 'tous', recherche: '', categorie: '', tri: 'created_at:desc', miens: false, page: 1 }))
  }
  return etats.get(ville)
}

/** Le nombre d'éléments par page de la liste. */
export const PAR_PAGE = 20
