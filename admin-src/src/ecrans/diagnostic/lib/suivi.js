/**
 * Ce que la page attend du moteur, à travers le relais (lib/donnees/diagnostic.js) : une
 * réponse se calcule en arrière-plan et se lit par paquets d'événements, comme
 * les chiffres d'une zone tracée et le chargement du territoire. La carte d'une
 * réponse terminée se compose ensuite à part. Chaque attente s'arrête avec son
 * signal (la page qui se ferme, une autre question ouverte).
 */

const ATTENTE = 500 // entre deux lectures sans nouvel événement, en ms
const RATEES = 20 // lectures échouées de suite avant d'abandonner

function pause(ms, signal) {
  return new Promise((resolu, rejete) => {
    if (signal?.aborted) return rejete(new DOMException('Arrêt', 'AbortError'))
    const t = setTimeout(resolu, ms)
    signal?.addEventListener('abort', () => { clearTimeout(t); rejete(new DOMException('Arrêt', 'AbortError')) }, { once: true })
  })
}

// Une lecture qui échoue (réseau, instance qui redémarre) est refaite, sauf une question introuvable.
async function lire(appel, ratees, signal) {
  try { return { r: await appel(), ratees: 0 } } catch (e) {
    if (e.name === 'AbortError' || e.statut === 404 || e.statut === 403 || ratees + 1 > RATEES) throw e
    await pause(1500, signal)
    return { r: null, ratees: ratees + 1 }
  }
}

/**
 * Suit une réponse jusqu'à sa fin. `recevoir(events, complete)` reçoit chaque
 * paquet ; `complete` dit que le paquet contient toute la réponse (elle était
 * déjà terminée) et remplace ce qui a été reçu avant. Rend l'état final
 * (complete, failed, stopped, expired).
 */
export async function suivreReponse(api, id, { recevoir, signal }) {
  let depuis = 0, ratees = 0
  for (;;) {
    const lu = await lire(() => api.getDiagnosticEvents(id, depuis, signal), ratees, signal)
    ratees = lu.ratees
    if (!lu.r) continue
    const { events = [], done, next, status, complete } = lu.r
    if (complete) { recevoir(events, true); return status }
    if (events.length) recevoir(events, false)
    depuis = next ?? depuis + events.length
    if (done) return status
    if (!events.length) await pause(ATTENTE, signal)
  }
}

/** Suit un calcul sans question (chiffres d'une zone, chargement du territoire) jusqu'à sa fin. */
export async function suivreCalcul(api, job, { recevoir, signal }) {
  let depuis = 0, ratees = 0
  for (;;) {
    const lu = await lire(() => api.getDiagnosticJob(job, depuis), ratees, signal)
    ratees = lu.ratees
    if (!lu.r) continue
    const { events = [], done, next } = lu.r
    if (events.length && recevoir(events) === false) return
    depuis = next ?? depuis + events.length
    if (done) return
    if (!events.length) await pause(ATTENTE, signal)
  }
}

/** Les chiffres d'une zone tracée, calculés par le moteur sans modèle : { area_km2, communes, tiles, sources, presentes }. */
export async function mesurerZone(api, geometry, signal) {
  const { job } = await api.measureDiagnosticZone(geometry)
  let chiffres = null, erreur = null
  await suivreCalcul(api, job, {
    signal,
    recevoir: (events) => {
      for (const e of events) {
        if (e.type === 'zone_chiffres') chiffres = e.data
        if (e.type === 'error') erreur = e
      }
      return !(chiffres || erreur)
    },
  })
  if (erreur) throw Object.assign(new Error(erreur.message || 'La zone n\'a pas pu être mesurée.'), { definitive: Boolean(erreur.definitive) })
  if (!chiffres) throw new Error('Le calcul de la zone s\'est interrompu avant la fin. Réessayez.')
  return chiffres
}

/**
 * Demande au moteur de charger le territoire et suit ce chargement :
 * `recevoir(e)` reçoit chaque événement `chargement`. Rend faux si l'espace
 * n'a pas de territoire de l'assistant.
 */
export async function prechauffer(api, { recevoir, signal }) {
  const { job } = await api.preheatDiagnostic()
  if (!job) return false
  await suivreCalcul(api, job, {
    signal,
    recevoir: (events) => {
      for (const e of events) if (e.type === 'chargement' && recevoir(e)) return false
      return true
    },
  })
  return true
}

/**
 * La carte composée d'une réponse terminée : déjà faite, ou demandée au moteur
 * avec la description de ses couches (carte.js, descriptionPourComposer) puis
 * attendue une minute au plus. Rend null si elle ne vient pas : la carte
 * garde alors les couches lues par la recherche.
 */
export async function carteComposee(api, id, decrire, signal) {
  const lue = await api.getDiagnosticMap(id)
  if (lue?.carte) return lue.carte
  if (!lue?.en_cours) {
    const description = decrire()
    if (!description.couches.length) return null
    const demandee = await api.requestDiagnosticMap(id, description)
    if (demandee?.carte) return demandee.carte
  }
  for (let i = 0; i < 40; i++) {
    await pause(1500, signal)
    const r = await api.getDiagnosticMap(id)
    if (r?.carte) return r.carte
    if (!r?.en_cours) return null
  }
  return null
}
