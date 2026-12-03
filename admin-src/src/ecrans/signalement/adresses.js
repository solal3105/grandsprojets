/* Les adresses de la section Signalement, et la page que chacune montre :
 *   /admin/participer/              la file des signalements
 *   /admin/participer/categories/   ce que les habitants peuvent signaler (administrateurs)
 *   /admin/participer/statuts/      les mots et les couleurs des statuts (administrateurs)
 *   /admin/participer/config/       les réglages du module (administrateurs) */

const RACINE = '/admin/participer/'
export const PAGES = { file: RACINE, categories: `${RACINE}categories/`, statuts: `${RACINE}statuts/`, reglages: `${RACINE}config/` }

/** La page que montre un chemin ; une adresse inconnue montre la file. */
export function lirePage(chemin) {
  const segment = chemin.replace(/^\/admin\/participer\/?/, '').split('/').filter(Boolean)[0]
  if (segment === 'categories' || segment === 'statuts') return segment
  if (segment === 'config') return 'reglages'
  return 'file'
}
