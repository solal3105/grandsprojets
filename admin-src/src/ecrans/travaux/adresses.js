/* Les adresses de la section Travaux, et la page que chacune montre :
 *   /admin/travaux/           la liste des chantiers
 *   /admin/travaux/config/    les réglages du module
 *   /admin/travaux/nouveau/   un nouveau chantier
 *   /admin/travaux/<id>/      la modification d'un chantier */
const RACINE = '/admin/travaux/'

export const adresses = {
  liste: RACINE,
  reglages: `${RACINE}config/`,
  nouveau: `${RACINE}nouveau/`,
  chantier: (id) => `${RACINE}${id}/`,
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** La page que montre un chemin ; une adresse inconnue montre la liste. */
export function lireAdresse(chemin) {
  const segment = chemin.replace(/^\/admin\/travaux\/?/, '').split('/').filter(Boolean)[0]
  if (segment === 'config') return { page: 'reglages' }
  if (segment === 'nouveau') return { page: 'formulaire', id: null }
  if (UUID.test(segment || '')) return { page: 'formulaire', id: segment }
  return { page: 'liste' }
}
