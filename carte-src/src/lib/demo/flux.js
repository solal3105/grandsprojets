/* La génération d'une carte, telle que le serveur la raconte
 * (netlify/functions/demo-generate.mjs) : six invocations courtes en flux
 * SSE (sources, analyse, localisation, illustrations, rédaction, création),
 * enchaînées par le navigateur. Une coupure est reprise toute seule.
 *
 * Ce fichier ne connaît que le protocole : chaque message du serveur est
 * rendu à `surMessage`, la fin à `surFin`, l'échec définitif à `surEchec`
 * avec son motif (`sans-projet`, `quota`, sinon `technique`). */

const ROUTE = '/api/demo-generate'
/* La reprise ciblée (viser la phase en cours) n'est tentée qu'une fois par
 * phase ; les suivantes repassent par la route d'analyse, seule capable de
 * retrouver la bonne phase depuis n'importe quel état et de lever un verrou
 * laissé par une invocation tuée. */
const REPRISES_PAR_PHASE = 4
/* Plafond dur pour une génération entière, jamais rechargé : le compteur par
 * phase se recharge à chaque phase franchie, et une erreur qui relançait
 * l'analyse pouvait sinon tourner sans fin en repayant l'IA. */
const REPRISES_EN_TOUT = 12
const ATTENTE_REPRISE_MS = 1800
/* La phase est tenue par une autre invocation : celle que le serveur a
 * relayée quand la page s'est fermée. On revient la voir sans compter de
 * reprise, le temps qu'elle finisse (une invocation dure au plus une minute). */
const ATTENTE_OCCUPEE_MS = 5000
const ATTENTES_OCCUPEES_MAX = 36

export function creerGeneration({ cleStand = '', surMessage, surFin, surEchec, surReprise, surAttente }) {
  let flux = null
  let commune = null
  let phase = null
  let ville = null
  let reprises = 0
  let reprisesEnTout = 0
  let repriseCibleeTentee = false
  let attentesOccupees = 0
  let attente = 0
  let actif = false

  const adresseDeDepart = (regen) => {
    const q = new URLSearchParams({ commune: commune.code })
    if (cleStand) q.set('k', cleStand)
    if (regen) q.set('regen', '1')
    return `${ROUTE}?${q}`
  }
  const adresseDePhase = () => `${ROUTE}?${new URLSearchParams({ phase, ville })}`

  function fermer() {
    flux?.close()
    flux = null
  }

  function ouvrir(adresse) {
    fermer()
    flux = new EventSource(adresse)
    flux.onmessage = (e) => {
      let msg
      try { msg = JSON.parse(e.data) } catch { return }
      journaliser(msg)
      if (msg.type === 'phase') {
        // Une phase franchie recharge son crédit de reprises, jamais le plafond global
        reprises = 0
        repriseCibleeTentee = false
        attentesOccupees = 0
        phase = msg.next
        ville = msg.ville
        ouvrir(adresseDePhase())
        return
      }
      if (msg.type === 'done') { fermer(); actif = false; surFin(msg); return }
      if (msg.type === 'error') {
        fermer()
        if (msg.kind === 'occupe') attendreLaPhase()
        else if (msg.retryable) reprendre(msg.debug)
        else echouer(msg.kind, msg.message, msg.debug)
        return
      }
      surMessage(msg)
    }
    flux.onerror = () => {
      if (!flux) return
      console.warn('[demo] connexion interrompue, reprise')
      fermer()
      reprendre()
    }
  }

  function reprendre(debug) {
    if (debug) console.error('[demo-generate]', debug)
    if (!actif) return
    if (reprises >= REPRISES_PAR_PHASE || reprisesEnTout >= REPRISES_EN_TOUT) {
      echouer('technique', 'La génération n\'a pas abouti malgré plusieurs tentatives.')
      return
    }
    reprises++
    reprisesEnTout++
    surReprise?.(reprises, REPRISES_PAR_PHASE)
    clearTimeout(attente)
    attente = setTimeout(() => {
      if (!actif || flux) return
      const ciblee = phase && ville && !repriseCibleeTentee
      if (ciblee) repriseCibleeTentee = true
      ouvrir(ciblee ? adresseDePhase() : adresseDeDepart(false))
    }, ATTENTE_REPRISE_MS)
  }

  function attendreLaPhase() {
    if (!actif) return
    if (++attentesOccupees > ATTENTES_OCCUPEES_MAX) {
      echouer('technique', 'La génération n\'a pas abouti malgré plusieurs tentatives.')
      return
    }
    surAttente?.()
    clearTimeout(attente)
    attente = setTimeout(() => {
      if (actif && !flux) ouvrir(adresseDePhase())
    }, ATTENTE_OCCUPEE_MS)
  }

  function echouer(motif, message, debug) {
    if (debug) console.error('[demo-generate]', debug)
    // Le message technique reste dans la console : il est illisible pour un maire
    if (message) console.warn('[demo] fin sans carte :', motif, message)
    actif = false
    surEchec(motif || 'technique', message || '', { phase, reprises: reprisesEnTout })
  }

  return {
    lancer(c, { regen = false } = {}) {
      arreter()
      commune = c
      phase = null
      ville = null
      reprises = 0
      reprisesEnTout = 0
      repriseCibleeTentee = false
      attentesOccupees = 0
      actif = true
      ouvrir(adresseDeDepart(regen))
    },
    arreter,
    get phase() { return phase },
  }

  function arreter() {
    actif = false
    clearTimeout(attente)
    fermer()
  }
}

// Le journal du navigateur suit le déroulé, pour diagnostiquer un blocage
function journaliser(msg) {
  if (msg.type === 'step') console.log(`[demo] ${msg.id} ${msg.status}`, msg.label, msg.detail || '')
  else if (msg.type === 'phase') console.log('[demo] phase suivante :', msg.next, msg.ville)
  else if (msg.type === 'error') console.warn(`[demo] erreur ${msg.retryable ? '(reprise)' : '(définitive)'} :`, msg.message)
  else if (msg.type === 'done') console.log('[demo] terminé', msg.projectsCount ?? '', msg.url)
}
