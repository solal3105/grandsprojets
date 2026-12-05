/* Les pages de Diagnostic terrain (routes de src/router.js), et ce que chacune montre :
 *   /admin/diagnostic/                       une nouvelle question
 *   /admin/diagnostic/conversations/{id}/    une conversation de l'espace
 *   /admin/diagnostic/donnees/               les données que lit l'assistant
 */

/** Ce que montre une route : { vue: 'questions' | 'donnees', id }. */
export function vueDe(route) {
  const id = route.params.id ? String(route.params.id).toLowerCase() : null
  if (route.name === 'diagnostic-donnees') return { vue: 'donnees', id: null }
  if (route.name === 'diagnostic-conversation') return { vue: 'questions', id }
  return { vue: 'questions', id: null }
}

/** La route d'une vue. */
export function adresse({ vue, id = null }) {
  if (vue === 'donnees') return { name: 'diagnostic-donnees' }
  return id ? { name: 'diagnostic-conversation', params: { id } } : { name: 'diagnostic-question' }
}
