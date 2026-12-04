/* Les pages de la section Travaux (routes de src/router.js) :
 *   /admin/travaux/           la liste des chantiers
 *   /admin/travaux/config/    les réglages du module
 *   /admin/travaux/nouveau/   un nouveau chantier
 *   /admin/travaux/<id>/      la modification d'un chantier */
export const adresses = {
  liste: { name: 'travaux-liste' },
  reglages: { name: 'travaux-reglages' },
  nouveau: { name: 'travaux-nouveau' },
  chantier: (id) => ({ name: 'travaux-chantier', params: { id } }),
}

/** La page que montre une route de la section. */
export function pageDe(route) {
  if (route.name === 'travaux-reglages') return { page: 'reglages' }
  if (route.name === 'travaux-nouveau') return { page: 'formulaire', id: null }
  if (route.name === 'travaux-chantier') return { page: 'formulaire', id: route.params.id.toLowerCase() }
  return { page: 'liste' }
}
