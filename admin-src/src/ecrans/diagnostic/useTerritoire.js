import { computed, markRaw, onBeforeUnmount, ref, shallowRef } from 'vue'
import { decoderApercu, clesApercu, couleursApercu } from './lib/apercu.js'
import { avancement, nouveauChargement, recevoir } from './lib/chargement.js'
import * as mesure from './lib/mesure.js'
import { prechauffer } from './lib/suivi.js'
import { nomsDuTerritoire } from './lib/territoire.js'

/* Le territoire de l'assistant qui couvre l'espace : sa description (couches,
 * champs, lieux), l'aperçu de ses données et le contour de ses communes pour
 * la carte d'accueil, et son chargement par le moteur, demandé dès l'ouverture
 * puis rappelé toutes les quatre minutes tant que la page est visible, pour
 * que la première question ne l'attende pas.
 *
 * `etat` : lecture, reveil (le moteur endormi tarde : la lecture est
 * reprise d'elle-même), pret, eteint (le module n'est pas allumé pour
 * l'espace), absent (aucun territoire ne couvre l'espace), indisponible
 * (l'assistant n'est pas configuré sur ce site) ou erreur. */

const RAPPEL = 4 * 60 * 1000
// Un moteur endormi peut faire échouer les premières lectures : elles sont reprises, deux secondes plus tard
const REPRISES = 2, PAUSE = 2000
const passager = (e) => e.statut === 502 || e.statut === 504 || e.statut === 0

export function useTerritoire(api) {
  const etat = ref('lecture')
  const message = ref('')
  const territoire = shallowRef(null)
  const espace = shallowRef(null)
  const apercu = shallowRef(null)
  const contour = shallowRef(null)
  const noms = computed(() => nomsDuTerritoire(territoire.value))
  const cles = computed(() => (apercu.value ? clesApercu(apercu.value) : []))
  const couleurs = computed(() => couleursApercu(cles.value))

  // Le chargement est un objet que les événements du moteur modifient : `tic` avance pour qu'on le relise.
  const chargement = shallowRef(null)
  const tic = ref(0)
  const avance = computed(() => {
    void tic.value
    return chargement.value ? avancement(chargement.value, { apercu: apercu.value, layers: territoire.value?.layers }) : null
  })

  const controle = new AbortController()
  let rappel = null, image = 0
  const animer = () => {
    cancelAnimationFrame(image)
    const pas = () => {
      tic.value++
      if (chargement.value?.phase === 'charge' || chargement.value?.phase === 'attente') image = requestAnimationFrame(pas)
    }
    image = requestAnimationFrame(pas)
  }

  // `froid` : le moteur a dû charger le territoire. Un rappel discret n'est mesuré que dans ce cas.
  async function charger({ discret = false } = {}) {
    if (document.visibilityState !== 'visible') return
    const et = nouveauChargement(territoire.value.ville, territoire.value.nom), debut = Date.now()
    let froid = false
    if (!discret) { chargement.value = markRaw(et); animer() }
    try {
      const ok = await prechauffer(api, {
        signal: controle.signal,
        recevoir: (e) => {
          // Un rappel discret ne se montre que si le moteur recharge vraiment le territoire.
          if (e.etape === 'debut') froid = true
          if (discret && e.etape === 'debut') { chargement.value = markRaw(et); animer() }
          const fini = recevoir(et, e)
          tic.value++
          return fini
        },
      })
      if (!ok && !discret) et.phase = 'echec'
    } catch (e) {
      if (e.name === 'AbortError') return
      // Le chargement n'a pas pu être suivi : la première question chargera elle-même le territoire.
      if (!discret) et.phase = 'echec'
    }
    if (et.phase !== 'pret') et.phase = 'echec'
    tic.value++
    if (et.phase === 'pret' && apercuIncomplet()) lireApercu()
    if (!discret || froid) mesure.territoireCharge(et.phase === 'pret', debut, { fond: discret, froid })
  }

  const visible = () => {
    clearInterval(rappel)
    if (document.visibilityState !== 'visible' || etat.value !== 'pret') return
    rappel = setInterval(() => charger({ discret: true }), RAPPEL)
  }

  // L'aperçu des couches de l'espace est calculé par le moteur au préchauffage : celles qui manquent à l'ouverture
  // arrivent quand il est prêt, et l'aperçu est alors relu.
  const lireApercu = () => api.getDiagnosticOverview()
    .then((a) => { apercu.value = markRaw(decoderApercu(a) || { couches: {}, voies: null }) })
    .catch(() => { apercu.value ??= markRaw({ couches: {}, voies: null }) })
  const apercuIncomplet = () => Boolean(apercu.value) && Object.entries(territoire.value?.layers || {}).some(([k, l]) => l.origine === 'espace' && !apercu.value.couches[k])

  // Le territoire de l'espace, repris tant que l'échec est passager
  async function territoireDeLespace() {
    for (let essai = 0; ; essai++) {
      try {
        return await api.getDiagnosticTerritory()
      } catch (e) {
        if (essai >= REPRISES || !passager(e) || controle.signal.aborted) throw e
        etat.value = 'reveil'
        await new Promise((r) => { setTimeout(r, PAUSE) })
      }
    }
  }

  async function lire() {
    etat.value = 'lecture'
    const debut = Date.now()
    try {
      const d = await territoireDeLespace()
      if (d?.module === false) { etat.value = 'eteint'; mesure.territoireLu('eteint', debut); return }
      if (!d?.territoire) { etat.value = 'absent'; mesure.territoireLu('absent', debut); return }
      territoire.value = markRaw(d.territoire)
      espace.value = markRaw(d.espace || { couches: [], modules: [] })
      etat.value = 'pret'
      mesure.territoireLu('pret', debut, d.territoire)
      lireApercu()
      api.getDiagnosticOutline().then((c) => { contour.value = markRaw(c) }).catch(() => {})
      charger()
      visible()
      document.addEventListener('visibilitychange', visible)
    } catch (e) {
      etat.value = e.statut === 503 ? 'indisponible' : e.statut === 409 ? 'absent' : 'erreur'
      message.value = e.message
      mesure.territoireLu(etat.value, debut)
    }
  }

  /** Relit les données de l'espace après un ajout, un retrait ou un réglage : le territoire reste chargé. */
  async function rafraichirEspace() {
    const d = await api.getDiagnosticTerritory()
    if (!d?.territoire) return
    territoire.value = markRaw(d.territoire)
    espace.value = markRaw(d.espace || { couches: [], modules: [] })
  }

  onBeforeUnmount(() => {
    controle.abort()
    clearInterval(rappel)
    cancelAnimationFrame(image)
    document.removeEventListener('visibilitychange', visible)
  })

  lire()
  return { etat, message, territoire, espace, apercu, contour, noms, cles, couleurs, chargement, avance, tic, relire: lire, rafraichirEspace }
}
