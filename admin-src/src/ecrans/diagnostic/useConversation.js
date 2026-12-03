import { markRaw, onBeforeUnmount, ref, shallowReactive } from 'vue'
import { aUneCarte, appliquer, nouvelleReponse } from './lib/reponse.js'
import { carteComposee, suivreReponse } from './lib/suivi.js'
import { descriptionPourComposer, planDeCarte } from './lib/carte.js'

/* La conversation ouverte : ses échanges (une question et sa réponse), posés
 * ici ou rouverts depuis les questions de l'espace. Chaque réponse se lit par
 * paquets d'événements, rangés par reponse.js dans un objet brut (markRaw :
 * une réponse porte parfois des milliers d'objets, que Vue n'a pas à suivre).
 * L'échange, lui, est réactif par deux compteurs : `v` avance à chaque
 * paquet, `vc` quand la carte change. Une réponse terminée qui a une carte est
 * ensuite composée par le moteur (couches retenues, cadrage).
 *
 * Échange : { r, v, vc, arret }. `r.demande` garde ce qui est parti avec la
 * question (fichiers, zone, lieu, note, web, rapport), pour la reposer à l'identique ;
 * `r.finiLe` dit quand la réponse s'est terminée. */

const INTERROMPUE = 'La réponse s\'est interrompue avant la fin. Réessayez.'

/* Mesure d'audience (modules/analytics.js, absent sous un bloqueur) : chaque
 * question posée ici et son issue, sans le texte de la question. */
const mesurer = (evenement, proprietes) => window.OPAnalytics?.capture(evenement, proprietes)

export function useConversation(api, { store, noms }) {
  const conversation = ref(crypto.randomUUID())
  const echanges = shallowReactive([])
  const controles = new Set()

  const echange = (r) => shallowReactive({ r: markRaw(r), v: 0, vc: 0, arret: false })
  const rafraichir = (e) => {
    if (e.r.termine) e.r.finiLe ??= Date.now()
    e.v = e.r.version
    e.vc = e.r.versionCarte
  }

  // Une réponse relue en entier (elle s'est terminée entre deux lectures) repart de zéro ; ce qui l'accompagne
  // (demande, fin) reste, et ses compteurs continuent d'avancer pour que l'écran la redessine.
  function recommencer(r) {
    const { id, question, tour, conversation: c, auteur, creeLe, version, versionCarte } = r
    Object.assign(r, nouvelleReponse({ id, question, tour, conversation: c, auteur, creeLe }), { version, versionCarte: versionCarte + 1 })
  }

  function terminer(e, erreur) {
    e.r.erreur = erreur
    e.r.termine = true
    e.r.version++
    rafraichir(e)
  }

  async function composer(e, signal) {
    const r = e.r
    const decrire = () => descriptionPourComposer(r, planDeCarte(r, noms.value), noms.value)
    const carte = await carteComposee(api, r.id, decrire, signal).catch(() => null)
    if (!carte || signal.aborted) return
    r.composition = carte
    r.versionCarte++
    rafraichir(e)
  }

  async function suivre(e) {
    const r = e.r, controle = new AbortController()
    controles.add(controle)
    try {
      const statut = await suivreReponse(api, r.id, {
        signal: controle.signal,
        recevoir: (events, complete) => {
          if (complete) recommencer(r)
          for (const ev of events) appliquer(r, ev)
          rafraichir(e)
        },
      })
      if (!r.termine) {
        if (statut === 'stopped') { r.arretee = true; terminer(e, null) } else terminer(e, INTERROMPUE)
      }
      if (e.posee) mesurer('assistant_answer_completed', { issue: r.erreur ? 'erreur' : r.arretee ? 'arretee' : 'reponse', duree_s: Math.round((Date.now() - r.creeLe) / 1000), tour: r.tour, carte: aUneCarte(r), document: Boolean(r.document) })
      if (r.answer && !r.erreur && aUneCarte(r)) await composer(e, controle.signal)
    } catch (err) {
      if (err.name !== 'AbortError') terminer(e, err.statut === 404 ? 'Cette réponse n\'existe plus.' : err.message || INTERROMPUE)
    } finally {
      controles.delete(controle)
    }
  }

  /**
   * Pose une question à la suite de la conversation. `fichiers` : les fichiers
   * lus par fichiers.js ({ joint, resume, nom }) ; `zone` : la zone tracée
   * ({ geometry, label }) ; `lieu` : le lieu choisi parmi ceux que l'assistant
   * propose ({ place, commune, pres_de }) avec son `libelle` ; `rapport` : le
   * rapport de diagnostic de la zone tracée.
   */
  async function poser(question, { fichiers = [], zone = null, lieu = null, libelle = '', note = false, web = false, rapport = false } = {}) {
    const tour = Math.max(0, ...echanges.map((x) => x.r.tour)) + 1
    const r = nouvelleReponse({ id: crypto.randomUUID(), question, tour, conversation: conversation.value, auteur: store.user?.id || null })
    r.demande = { fichiers, zone, lieu, libelle, note, web, rapport }
    const e = echange(r)
    e.posee = true
    echanges.push(e)
    mesurer('assistant_question_asked', { tour, fichiers: fichiers.length, zone: Boolean(zone), lieu_choisi: Boolean(lieu), note, web, rapport: Boolean(rapport && zone) })
    try {
      await api.askDiagnostic({
        id: r.id, conversation: conversation.value, tour, question,
        ...(fichiers.length ? { fichiers: fichiers.map((f) => f.joint) } : {}),
        ...(zone ? { zone_tracee: { geometry: zone.geometry, label: zone.label } } : {}),
        ...(lieu ? { place: lieu } : {}),
        ...(note ? { note: true } : {}), ...(web ? { web: true } : {}), ...(rapport && zone ? { rapport: true } : {}),
      })
    } catch (err) {
      terminer(e, err.message)
      mesurer('assistant_answer_completed', { issue: 'refusee', statut: err.statut ?? null, tour })
      return e
    }
    suivre(e)
    return e
  }

  /** Repose la question d'un échange telle qu'elle était partie. */
  const reposer = (e) => poser(e.r.question, e.r.demande || {})

  /** Arrête la réponse en cours : le moteur la clôt, et la lecture continue jusqu'à sa fin. */
  async function arreter(e) {
    if (!e || e.r.termine || e.arret) return
    e.arret = true
    await api.stopDiagnostic(e.r.id).catch(() => { e.arret = false })
  }

  function fermer() {
    for (const c of controles) c.abort()
    controles.clear()
    echanges.splice(0)
  }

  /** Une nouvelle conversation, vide. */
  function nouvelle() {
    fermer()
    conversation.value = crypto.randomUUID()
  }

  /** Rouvre une conversation de l'espace, tour après tour. Rend faux si elle n'existe pas. */
  async function ouvrir(id) {
    fermer()
    conversation.value = id
    const tours = await api.getDiagnosticQuestions({ conversation: id })
    if (conversation.value !== id) return true
    if (tours.length) mesurer('assistant_conversation_opened', { tours: tours.length })
    for (const t of tours) {
      const e = echange(nouvelleReponse({ id: t.id, question: t.question, tour: t.tour, conversation: id, auteur: t.user_id, creeLe: Date.parse(t.created_at) }))
      e.r.finiLe = t.finished_at ? Date.parse(t.finished_at) : null
      echanges.push(e)
      suivre(e)
    }
    return tours.length > 0
  }

  onBeforeUnmount(fermer)
  return { conversation, echanges, poser, reposer, arreter, nouvelle, ouvrir }
}
