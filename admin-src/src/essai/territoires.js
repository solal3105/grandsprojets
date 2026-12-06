import { shallowRef } from 'vue'
import { clientDuRelais } from '@/lib/donnees/relais-diagnostic.js'

/* Les territoires que couvre l'assistant, rangés par département
 * ([{ code, nom, territoires: [{ ville, nom }] }]), lus une fois par visite
 * et partagés par le choix de la commune et l'écran des questions (le nom du
 * territoire ouvert). `etat` : lecture, pret ou erreur. */
const { relais } = clientDuRelais({ parametres: () => ({}) })

export const couverts = shallowRef([])
export const etatCouverts = shallowRef('lecture')
let lecture = null

export function lireCouverts() {
  lecture ??= relais('essai/territoires')
    .then((d) => { couverts.value = d; etatCouverts.value = 'pret' })
    .catch(() => { etatCouverts.value = 'erreur'; lecture = null })
  return lecture
}

/** Le nom d'un territoire couvert, s'il est dans la liste. */
export const nomDuTerritoire = (ville) => couverts.value.flatMap((d) => d.territoires).find((t) => t.ville === ville)?.nom || ''

/** Les communes de ce nom (les plus peuplées d'abord), chacune avec le territoire qui la couvre, ou null. */
export const chercherCommunes = (nom, signal) => relais('essai/communes', { params: { nom }, signal })
