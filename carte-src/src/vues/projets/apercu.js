/* L'aperçu d'un projet au survol de son tracé (ApercuSurvol), le même sur la
 * carte et sur la page d'une ville : sa photo, sa catégorie, son nom et son
 * résumé. Seul ce que fait le clic change d'une page à l'autre. Un tracé dont
 * le projet n'est pas (encore) lu garde au moins son nom. */
export function apercuProjet(f, projet, categorie, repli, action) {
  return {
    cle: `projet:${f.properties.id}`,
    titre: projet?.nom || f.properties.project_name,
    image: projet?.couverture || null,
    etiquette: { nom: categorie?.nom || f.properties.category, couleur: categorie?.couleur || repli, icone: categorie?.icone },
    texte: projet?.resume || projet?.description || '',
    action,
  }
}
