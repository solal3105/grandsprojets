/* Le relais de l'assistant du Diagnostic terrain
 * (netlify/functions/assistant-diagnostic.mjs), vu d'une page : ce qu'on lui
 * demande, et ses refus rendus en erreurs au message lisible. Deux pages s'en
 * servent, chacune avec sa façon de se présenter : l'administration (la
 * session du compte et l'espace, lib/donnees/diagnostic.js) et l'essai public
 * (le témoin du visiteur et le territoire choisi, src/essai/). */

/**
 * Le client du relais. `parametres()` : ce que chaque demande nomme ({ ville }
 * ou { territoire }) ; `entetes()` : comment elle se présente. Chaque
 * fonction rend le corps JSON, ou lève une erreur au message lisible ;
 * `statut` porte le code HTTP (402 : le crédit de l'essai est épuisé, 429 :
 * la journée est épuisée, 409 : territoire pas encore prêt).
 */
export function clientDuRelais({ parametres, entetes = () => ({}) }) {
  async function relais(route, { method = 'GET', params = {}, body, signal } = {}) {
    const nomme = parametres()
    const init = { method, headers: entetes(), signal, cache: 'no-store' }
    if (body) {
      init.headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify({ ...nomme, ...body })
    }
    let r
    try {
      r = await fetch(`/api/diagnostic/${route}?${new URLSearchParams({ ...nomme, ...params })}`, init)
    } catch (e) {
      if (e.name === 'AbortError') throw e
      throw Object.assign(new Error(e.name === 'TimeoutError' ? 'Le serveur a mis trop de temps à répondre. Réessayez dans quelques instants.' : 'Nous ne joignons pas le serveur. Vérifiez la connexion, puis réessayez.'), { statut: 0 })
    }
    if (r.status === 204) return null
    const data = await r.json().catch(() => null)
    if (!r.ok) throw Object.assign(new Error(data?.error || `Le serveur a répondu ${r.status}.`), { statut: r.status })
    return data
  }

  return {
    relais,
    /** Le territoire de l'assistant, ce qu'il lit, et les données de l'espace ({ territoire, espace }). */
    getDiagnosticTerritory: () => relais('territoire'),
    /** Aperçu des données du territoire pour la carte d'accueil (voir ecrans/diagnostic/lib/apercu.js). */
    getDiagnosticOverview: () => relais('apercu'),
    /** Contours des communes du territoire (FeatureCollection). */
    getDiagnosticOutline: () => relais('contour'),
    /** Pose une question : { id, conversation, tour, question, fichiers?, zone_tracee?, place?, note?, web? }. */
    askDiagnostic: (demande) => relais('question', { method: 'POST', body: demande }),
    /** Événements d'une réponse à partir du morceau `depuis` : { events, done, next, status, complete? }. */
    getDiagnosticEvents: (id, depuis, signal) => relais('evenements', { params: { id, depuis }, signal }),
    stopDiagnostic: (id) => relais('arret', { method: 'POST', params: { id } }),
    /** Demande la carte composée d'une réponse terminée (description de ses couches, voir lib/carte.js). */
    requestDiagnosticMap: (id, description) => relais('carte', { method: 'POST', body: { id, ...description } }),
    getDiagnosticMap: (id) => relais('carte', { params: { id } }),
    /** Lance les chiffres d'une zone tracée (sans modèle) : rend { job }, à suivre par getDiagnosticJob. */
    measureDiagnosticZone: (geometry) => relais('zone', { method: 'POST', body: { geometry } }),
    /** Charge le territoire dans le moteur avant la première question. */
    preheatDiagnostic: () => relais('prechauffer', { method: 'POST', body: {} }),
    getDiagnosticJob: (job, depuis = 0) => relais('job', { params: { job, depuis } }),
  }
}
