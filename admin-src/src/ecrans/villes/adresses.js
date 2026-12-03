/* Les adresses de la page Villes, et la page que chacune montre :
 *   /admin/villes/            la liste des villes
 *   /admin/villes/nouvelle/   la création d'une ville */
const RACINE = '/admin/villes/'

export const adresses = {
  liste: RACINE,
  nouvelle: `${RACINE}nouvelle/`,
}

/** La page que montre un chemin ; une adresse inconnue montre la liste. */
export function lireAdresse(chemin) {
  const segment = chemin.replace(/^\/admin\/villes\/?/, '').split('/').filter(Boolean)[0]
  return segment === 'nouvelle' ? 'formulaire' : 'liste'
}
