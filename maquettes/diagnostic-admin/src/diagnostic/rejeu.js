import { computed, ref, shallowRef } from 'vue'

/* Rejoue une vraie réponse du moteur à partir de ses événements enregistrés
 * (model, tool, zone, overlay, final), avec leurs durées réelles accélérées.
 * C'est le même flux que la page lit en direct sur /api/events : l'écran
 * réel n'aura qu'à brancher la source. */

// Ce que dit chaque outil quand le moteur ne donne pas de phrase d'avancement.
const OUTILS = {
  make_zone: 'Je délimite la zone',
  union_zone: 'Je réunis les zones',
  list_features: 'Je relève les objets',
  field_stats: 'Je compte par heure',
  rank_places: 'Je compare les lieux',
  query_osm: 'Je cherche dans OpenStreetMap',
  itinerary: 'Je calcule le trajet',
  junctions: 'Je repère les carrefours',
  read_texts: 'Je lis les remarques',
  zone_overview: 'Je fais les comptes de la zone',
  calculer: 'Je vérifie les calculs',
  arbres_rues: 'Je compte les arbres rue par rue',
  redaction: 'Je rédige la réponse',
}
export const TYPE_OUTIL = {
  make_zone: 'zone', union_zone: 'zone', itinerary: 'trajet', list_features: 'liste', field_stats: 'calcul', calculer: 'calcul',
  rank_places: 'classement', junctions: 'classement', query_osm: 'carte', read_texts: 'lecture', zone_overview: 'calcul', arbres_rues: 'calcul', redaction: 'redaction',
}

/** Les étapes lisibles d'une réponse : une ligne par geste, les gestes répétés regroupés. */
export function etapesDe(evenements) {
  const etapes = []
  for (const e of evenements) {
    if (e.type !== 'tool' || e.name.startsWith('answer')) continue
    const texte = (e.avancement || OUTILS[e.name] || e.name).replace(/\s*\([a-z_]+#\d+\)/g, '').replace(/, rayon de \d+.*$/, '')
    const prec = etapes.at(-1)
    if (prec && prec.outil === e.name && e.name === 'make_zone' && prec.pas === e.step) {
      prec.repetitions++
      prec.texte = `Je délimite ${prec.repetitions} zones de 150 m autour des écoles`
      continue
    }
    etapes.push({ outil: e.name, type: TYPE_OUTIL[e.name] || 'calcul', texte, pas: e.step, repetitions: 1, ms: e.ms || 0 })
  }
  return etapes
}

/** Une réponse rejouée. `arreter` coupe les minuteurs (à appeler quand on la quitte). */
export function creerRejeu(enregistrement, { acceleration = 4 } = {}) {
  const evenements = enregistrement.events
  const final = evenements.find((e) => e.type === 'final')
  const toutesEtapes = etapesDe(evenements)

  const phase = ref('attente') // attente, recherche, redaction, terminee
  const nbEtapes = ref(0)
  const zones = shallowRef([])
  const couches = shallowRef([])
  const texte = ref('')
  const ecoule = ref(0)
  let minuteurs = []
  let debut = 0
  let horloge = null

  const etapes = computed(() => toutesEtapes.slice(0, nbEtapes.value).map((e, i) => ({ ...e, enCours: phase.value === 'recherche' && i === nbEtapes.value - 1 })))

  function arreter() {
    minuteurs.forEach(clearTimeout)
    minuteurs = []
    clearInterval(horloge)
  }

  function tout() {
    arreter()
    zones.value = evenements.filter((e) => e.type === 'zone')
    couches.value = evenements.filter((e) => e.type === 'overlay')
    nbEtapes.value = toutesEtapes.length
    texte.value = final.answer
    ecoule.value = enregistrement.ms
    phase.value = 'terminee'
  }

  function jouer() {
    arreter()
    phase.value = 'recherche'
    nbEtapes.value = 0
    zones.value = []
    couches.value = []
    texte.value = ''
    debut = performance.now()
    horloge = setInterval(() => { ecoule.value = Math.min(enregistrement.ms, (performance.now() - debut) * acceleration) }, 100)
    let t = 400
    const plus = (ms) => { t += Math.max(120, ms / acceleration) }
    let etape = 0
    for (const e of evenements) {
      if (e.type === 'model' && e.role !== 'redaction') plus(e.ms)
      else if (e.type === 'tool' && !e.name.startsWith('answer')) {
        const n = etapesDe(evenements.slice(0, evenements.indexOf(e) + 1)).length
        if (n > etape) { etape = n; minuteurs.push(setTimeout(() => { nbEtapes.value = n }, t)) }
        plus(Math.min(e.ms || 0, 1500))
      } else if (e.type === 'zone') minuteurs.push(setTimeout(() => { zones.value = [...zones.value, e] }, t))
      else if (e.type === 'overlay' && !e.context) minuteurs.push(setTimeout(() => { couches.value = [...couches.value, e] }, t))
    }
    // La rédaction : le texte arrive mot à mot, comme le flux delta du moteur.
    minuteurs.push(setTimeout(() => {
      phase.value = 'redaction'
      couches.value = evenements.filter((e) => e.type === 'overlay')
      const mots = final.answer.split(/(?<=\s)/)
      let i = 0
      const pas = () => {
        if (i >= mots.length) { tout(); return }
        // Les tableaux et les renvois arrivent d'un bloc, le reste par paquets de mots
        const n = mots[i].startsWith('|') || mots[i].startsWith('[[') ? 12 : 3
        texte.value += mots.slice(i, i + n).join('')
        i += n
        minuteurs.push(setTimeout(pas, 28))
      }
      pas()
    }, t))
  }

  return { enregistrement, phase, etapes, zones, couches, texte, ecoule, final, jouer, tout, arreter, toutesEtapes }
}
