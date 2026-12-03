/* L'icône et la couleur qu'un espace a enregistrées (catégorie, statut,
 * chantier, module), telles que la carte publique les affiche : nettoyées par
 * les mêmes garde-fous qu'elle (security-utils.js), jamais lues telles quelles. */

/** Une classe d'icône Font Awesome enregistrée, ou `repli`. */
export function iconeDonnee(classe, repli = 'fa-solid fa-circle') {
  return window.normalizeIconClass ? window.normalizeIconClass(classe, repli) : repli
}

/** Une couleur enregistrée, si c'en est une vraie, ou `repli`. */
export function couleurDonnee(couleur, repli = '') {
  return window.SecurityUtils?.safeColor?.(couleur, repli) || repli
}
