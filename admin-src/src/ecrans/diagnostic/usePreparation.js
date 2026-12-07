import { onBeforeUnmount, ref, shallowRef } from 'vue'
import * as mesure from './lib/mesure.js'

/* La préparation des données d'un espace qu'aucun territoire de l'assistant ne
 * couvre (netlify/functions/lib/fabrique-territoire.mjs) : la dernière lancée
 * pour sa commune, relue toutes les quinze secondes tant qu'elle tourne, et le
 * geste qui la lance (super administrateur). Une fois les données prêtes, le
 * moteur se redéploie avec le nouveau territoire : la page attend qu'il le
 * propose, puis rouvre l'assistant (`relire`).
 *
 * `phase` : lecture, libre (rien ne tourne), attente, en_cours, en_ligne (les
 * données sont prêtes, l'assistant se met en ligne), echec. */

const RELECTURE = 15_000
// Une préparation finie depuis longtemps ne se montre plus : la page revient à son message d'avant, et se relance.
const OUBLI = { termine: 20 * 60_000, echec: 24 * 3_600_000 }

export function usePreparation(api, { relire }) {
  const phase = ref('lecture')
  const preparation = shallowRef(null)
  const peutLancer = ref(false)
  const envoi = ref(false)
  const erreur = ref('')
  let minuterie = null, vueTourner = false, fini = false

  const tourne = (p) => p?.etat === 'attente' || p?.etat === 'en_cours'
  const oubliee = (p) => Boolean(OUBLI[p?.etat]) && Date.now() - Date.parse(p.fin || p.debut) > OUBLI[p.etat]

  function poser(p) {
    preparation.value = p
    if (tourne(p)) vueTourner = true
    phase.value = !p || (!vueTourner && oubliee(p)) ? 'libre' : tourne(p) ? p.etat : p.etat === 'termine' ? 'en_ligne' : 'echec'
    // L'issue n'est mesurée que si la page a vu la préparation tourner : une ancienne préparation relue ne compte pas.
    if (vueTourner && !fini && (p?.etat === 'termine' || p?.etat === 'echec')) { fini = true; mesure.preparationFinie(p.etat === 'termine', p.debut) }
  }

  async function lire() {
    try {
      const d = await api.getDiagnosticPreparation()
      peutLancer.value = Boolean(d?.peutLancer)
      poser(d?.preparation || null)
    } catch {
      // Sans suivi, la page garde son message d'avant : écrire à l'équipe.
      if (phase.value === 'lecture') phase.value = 'libre'
    }
  }

  // Les données prêtes, le territoire arrive avec le moteur redéployé : il est relu jusqu'à ce qu'il réponde.
  async function territoireArrive() {
    try { return Boolean((await api.getDiagnosticTerritory())?.territoire) } catch { return false }
  }

  const suivie = () => ['attente', 'en_cours', 'en_ligne'].includes(phase.value)
  async function suivre() {
    clearTimeout(minuterie)
    minuterie = null
    if (document.visibilityState === 'visible') {
      if (phase.value === 'en_ligne') { if (await territoireArrive()) { relire(); return } }
      else await lire()
    }
    if (suivie()) minuterie = setTimeout(suivre, RELECTURE)
  }

  async function lancer() {
    if (envoi.value) return
    envoi.value = true
    erreur.value = ''
    try {
      const d = await api.prepareDiagnosticTerritory()
      mesure.preparationLancee()
      fini = false
      poser(d?.preparation || null)
      minuterie = setTimeout(suivre, RELECTURE)
    } catch (e) {
      erreur.value = e.message
    } finally {
      envoi.value = false
    }
  }

  const visible = () => { if (document.visibilityState === 'visible' && minuterie) suivre() }
  document.addEventListener('visibilitychange', visible)
  onBeforeUnmount(() => { clearTimeout(minuterie); minuterie = null; document.removeEventListener('visibilitychange', visible) })

  lire().then(() => { if (suivie()) minuterie = setTimeout(suivre, phase.value === 'en_ligne' ? 0 : RELECTURE) })
  return { phase, preparation, peutLancer, envoi, erreur, lancer }
}
