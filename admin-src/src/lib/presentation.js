/* L'icône et la couleur qu'un espace a enregistrées (catégorie, statut,
 * chantier, module), telles que la carte publique les affiche : nettoyées par
 * les mêmes garde-fous qu'elle (securite.js), jamais lues telles quelles. */
import { normalizeIconClass, safeColor } from './securite.js'

/** Une classe d'icône Font Awesome enregistrée, ou `repli`. */
export function iconeDonnee(classe, repli = 'fa-solid fa-circle') {
  return normalizeIconClass(classe, repli)
}

/** Une couleur enregistrée, si c'en est une vraie, ou `repli`. */
export function couleurDonnee(couleur, repli = '') {
  return safeColor(couleur, repli) || repli
}
