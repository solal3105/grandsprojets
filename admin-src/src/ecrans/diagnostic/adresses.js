/* Les adresses de Diagnostic terrain, et ce que chacune montre :
 *   /admin/diagnostic/                       une nouvelle question
 *   /admin/diagnostic/conversations/{id}/    une conversation de l'espace
 *   /admin/diagnostic/donnees/               les données que lit l'assistant
 *   /admin/diagnostic/dossiers/{id}/         un dossier de zone de l'ancien outil, en lecture seule
 *   /admin/diagnostic/{id}/                  l'adresse de ce dossier dans l'ancien outil, imprimée dans ses PDF */

const RACINE = '/admin/diagnostic/'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Ce que montre un chemin : { vue: 'questions' | 'donnees' | 'dossier', id }. Une adresse inconnue ouvre une question. */
export function lireAdresse(chemin) {
  const [page, id] = chemin.replace(/^\/admin\/diagnostic\/?/, '').split('/').filter(Boolean)
  if (page === 'donnees') return { vue: 'donnees', id: null }
  if (page === 'conversations' && UUID.test(id || '')) return { vue: 'questions', id: id.toLowerCase() }
  if (page === 'dossiers' && UUID.test(id || '')) return { vue: 'dossier', id: id.toLowerCase() }
  if (UUID.test(page || '')) return { vue: 'dossier', id: page.toLowerCase() }
  return { vue: 'questions', id: null }
}

/** Le chemin d'une vue. */
export function adresse({ vue, id = null }) {
  if (vue === 'donnees') return `${RACINE}donnees/`
  if (vue === 'dossier') return `${RACINE}dossiers/${id}/`
  return id ? `${RACINE}conversations/${id}/` : RACINE
}
