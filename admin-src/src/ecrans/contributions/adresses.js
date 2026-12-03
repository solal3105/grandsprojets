/* Les adresses de la section Contributions, et la page que chacune montre :
 *   /admin/contributions/              la liste des projets
 *   /admin/contributions/categories/   les catégories (administrateurs)
 *   /admin/contributions/123/          la page du projet 123
 *   /admin/contributions/nouveau/      un nouveau projet
 *   /admin/contributions/modifier/123/ la modification du projet 123 */
const RACINE = '/admin/contributions/'

export const adresses = {
  liste: RACINE,
  categories: `${RACINE}categories/`,
  nouveau: `${RACINE}nouveau/`,
  projet: (id) => `${RACINE}${id}/`,
  modifier: (id) => `${RACINE}modifier/${id}/`,
}

/** La page que montre un chemin ; une adresse inconnue montre la liste. */
export function lireAdresse(chemin) {
  const [premier, second] = chemin.replace(/^\/admin\/contributions\/?/, '').split('/').filter(Boolean)
  if (premier === 'categories') return { page: 'categories' }
  if (premier === 'nouveau') return { page: 'formulaire', id: null }
  if (premier === 'modifier' && /^\d+$/.test(second || '')) return { page: 'formulaire', id: Number(second) }
  if (/^\d+$/.test(premier || '')) return { page: 'projet', id: Number(premier) }
  return { page: 'liste' }
}
