/* Les pages de la section Carte (routes de src/router.js) :
 *   /admin/contributions/              la liste des projets
 *   /admin/contributions/categories/   les catégories (administrateurs)
 *   /admin/contributions/123/          la page du projet 123
 *   /admin/contributions/nouveau/      un nouveau projet
 *   /admin/contributions/modifier/123/ la modification du projet 123 */
export const adresses = {
  liste: { name: 'carte-liste' },
  categories: { name: 'carte-categories' },
  nouveau: { name: 'carte-nouveau' },
  projet: (id) => ({ name: 'carte-projet', params: { id } }),
  modifier: (id) => ({ name: 'carte-modifier', params: { id } }),
}

/** La page que montre une route de la section. */
export function pageDe(route) {
  const id = route.params.id ? Number(route.params.id) : null
  if (route.name === 'carte-categories') return { page: 'categories' }
  if (route.name === 'carte-nouveau') return { page: 'formulaire', id: null }
  if (route.name === 'carte-modifier') return { page: 'formulaire', id }
  if (route.name === 'carte-projet') return { page: 'projet', id }
  return { page: 'liste' }
}
