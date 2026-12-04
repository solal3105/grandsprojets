/* Les pages de Diagnostic terrain (routes de src/router.js), et ce que chacune montre :
 *   /admin/diagnostic/                       une nouvelle question
 *   /admin/diagnostic/conversations/{id}/    une conversation de l'espace
 *   /admin/diagnostic/donnees/               les données que lit l'assistant
 *   /admin/diagnostic/dossiers/{id}/         un dossier de zone de l'ancien outil, en lecture seule
 * L'adresse d'un dossier dans l'ancien outil (/admin/diagnostic/{id}/, imprimée dans ses PDF) mène à la sienne. */

/** Ce que montre une route : { vue: 'questions' | 'donnees' | 'dossier', id }. */
export function vueDe(route) {
  const id = route.params.id ? String(route.params.id).toLowerCase() : null
  if (route.name === 'diagnostic-donnees') return { vue: 'donnees', id: null }
  if (route.name === 'diagnostic-dossier') return { vue: 'dossier', id }
  if (route.name === 'diagnostic-conversation') return { vue: 'questions', id }
  return { vue: 'questions', id: null }
}

/** La route d'une vue. */
export function adresse({ vue, id = null }) {
  if (vue === 'donnees') return { name: 'diagnostic-donnees' }
  if (vue === 'dossier') return { name: 'diagnostic-dossier', params: { id } }
  return id ? { name: 'diagnostic-conversation', params: { id } } : { name: 'diagnostic-question' }
}
