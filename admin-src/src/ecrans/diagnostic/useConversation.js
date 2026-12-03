import { markRaw, onBeforeUnmount, ref, shallowReactive } from 'vue'
import { aUneCarte, appliquer, nouvelleReponse } from './lib/reponse.js'
import { carteComposee, suivreReponse } from './lib/suivi.js'
import { descriptionPourComposer, planDeCarte } from './lib/carte.js'
import * as mesure from './lib/mesure.js'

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
 * `r.finiLe` dit quand la réponse s'est terminée. Une question posée d'ici
 * est mesurée de son départ à sa carte (lib/mesure.js) ; une conversation
 * rouverte ne l'est qu'à son ouverture. */

const INTERROMPUE = 'La réponse s\'est interrompue avant la fin. Réessayez.'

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

  async function composer(e, signal, posee) {
    const r = e.r, debut = Date.now()
    const decrire = () => descriptionPourComposer(r, planDeCarte(r, noms.value), noms.value)
    const carte = await carteComposee(api, r.id, decrire, signal).catch(() => null)
    if (signal.aborted) return
    if (posee) mesure.carteComposee(r, Boolean(carte), debut)
    if (!carte) return
    r.composition = carte
    r.versionCarte++
    rafraichir(e)
  }

  // `posee` : la question vient d'être posée d'ici, et sa fin se mesure une fois. Une réponse rouverte ne l'est pas.
  async function suivre(e, posee = false) {
    const r = e.r, controle = new AbortController()
    controles.add(controle)
    let mesuree = !posee
    const finie = (issue = null) => { if (!mesuree) { mesuree = true; mesure.reponseFinie(r, { issue }) } }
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
      finie()
      if (r.answer && !r.erreur && aUneCarte(r)) await composer(e, controle.signal, posee)
    } catch (err) {
      if (err.name !== 'AbortError') terminer(e, err.statut === 404 ? 'Cette réponse n\'existe plus.' : err.message || INTERROMPUE)
      finie(r.termine ? null : 'abandoned')
    } finally {
      controles.delete(controle)
    }
  }

  /**
   * Pose une question à la suite de la conversation. `fichiers` : les fichiers
   * lus par fichiers.js ({ joint, resume, nom }) ; `zone` : la zone tracée
   * ({ geometry, label }) ; `lieu` : le lieu choisi parmi ceux que l'assistant
   * propose ({ place, commune, pres_de }) avec son `libelle` ; `rapport` : le
   * rapport de diagnostic de la zone tracée. `origine` dit d'où elle part,
   * pour la mesure (lib/mesure.js, questionPosee).
   */
  async function poser(question, { fichiers = [], zone = null, lieu = null, libelle = '', note = false, web = false, rapport = false } = {}, origine = 'typed') {
    const tour = Math.max(0, ...echanges.map((x) => x.r.tour)) + 1
    const r = nouvelleReponse({ id: crypto.randomUUID(), question, tour, conversation: conversation.value, auteur: store.user?.id || null })
    r.demande = { fichiers, zone, lieu, libelle, note, web, rapport }
    const e = echange(r)
    echanges.push(e)
    mesure.questionPosee(r, origine)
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
      mesure.reponseFinie(r, { issue: 'refused', statut: err.statut ?? null })
      return e
    }
    suivre(e, true)
    return e
  }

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

  /** Rouvre une conversation de l'espace, tour après tour. Rend faux si elle n'existe pas. `depuis` : pour la mesure. */
  async function ouvrir(id, depuis) {
    fermer()
    conversation.value = id
    const tours = await api.getDiagnosticQuestions({ conversation: id })
    if (conversation.value !== id) return true
    for (const t of tours) {
      const e = echange(nouvelleReponse({ id: t.id, question: t.question, tour: t.tour, conversation: id, auteur: t.user_id, creeLe: Date.parse(t.created_at) }))
      e.r.finiLe = t.finished_at ? Date.parse(t.finished_at) : null
      echanges.push(e)
      suivre(e)
    }
    if (tours.length) mesure.conversationOuverte(id, tours.length, depuis)
    return tours.length > 0
  }

  onBeforeUnmount(fermer)
  return { conversation, echanges, poser, arreter, nouvelle, ouvrir }
}
