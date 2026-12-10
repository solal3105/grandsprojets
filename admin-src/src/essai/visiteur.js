import { reactive } from 'vue'
import { clientDuRelais } from '@/lib/donnees/relais-diagnostic.js'
import * as mesure from './mesure.js'

/* Le visiteur de l'essai public, vu de la page : son crédit (une jauge, jamais
 * un montant), et ce qu'il fait pour le porter plus haut, confirmer son
 * adresse e-mail. Le relais le reconnaît à son témoin, que la page ne lit pas
 * (HttpOnly) : elle demande son état, et l'essai s'ouvre à la première visite.
 *
 * `etat` : attente, pret, refuse (trop d'essais ouverts depuis ce réseau
 * aujourd'hui) ou erreur. `credit` : { part, epuise, confirme, email }.
 * `offre` : la fenêtre de l'essai est ouverte (OffreEssai.vue). `stand` : la
 * page tourne sur la tablette d'un stand (main.js, `?stand=1`). */
/** La clé du stand, lue dans l'adresse : jamais montrée, envoyée une fois à l'ouverture de l'essai. */
export const cleStand = { valeur: '' }

export const visiteur = reactive({ etat: 'attente', credit: null, message: '', offre: false, stand: false })

const { relais } = clientDuRelais({ parametres: () => ({}) })

function recevoir(credit) {
  const avant = visiteur.credit
  visiteur.credit = credit
  if (credit?.epuise && !avant?.epuise) mesure.creditEpuise(credit)
}

/**
 * Ouvre l'essai : le visiteur qui revient retrouve le sien, un nouveau reçoit son témoin.
 * Sur un stand, la tablette passe de main en main : chaque ouverture de la page commence
 * un essai neuf, avec son propre crédit, sans les questions du visiteur précédent.
 */
export async function demarrer() {
  if (visiteur.etat === 'pret') return
  visiteur.etat = 'attente'
  try {
    const { credit } = visiteur.stand ? { credit: null } : await relais('essai/etat')
    if (credit) recevoir(credit)
    else {
      recevoir((await relais('essai/commencer', { method: 'POST', body: visiteur.stand ? { neuf: true, ...(cleStand.valeur ? { cle: cleStand.valeur } : {}) } : {} })).credit)
      mesure.essaiOuvert(visiteur.stand)
    }
    visiteur.etat = 'pret'
  } catch (e) {
    visiteur.etat = e.statut === 429 ? 'refuse' : 'erreur'
    visiteur.message = e.message
  }
}

/** Relit le crédit : après chaque réponse, et au retour sur la page (l'adresse a pu être confirmée ailleurs). */
export async function rafraichir() {
  if (visiteur.etat !== 'pret') return
  const { credit } = await relais('essai/etat').catch(() => ({ credit: visiteur.credit }))
  if (credit) recevoir(credit)
}

/** Envoie le lien qui confirme l'adresse ; lève une erreur au message lisible. */
export async function demanderAdresse(email, territoire) {
  try {
    await relais('essai/adresse', { method: 'POST', body: { email, territoire } })
    mesure.adresseDemandee('sent')
  } catch (e) {
    mesure.adresseDemandee(e.statut === 400 ? 'invalid' : e.statut === 429 ? 'limited' : e.statut === 409 ? 'already_confirmed' : 'failed')
    throw e
  }
}

/** Confirme l'adresse du lien reçu : l'essai de ce visiteur continue, sur cet appareil. */
export async function confirmer(jeton) {
  const { credit } = await relais('essai/confirmer', { method: 'POST', body: { jeton } })
  recevoir(credit)
  visiteur.etat = 'pret'
  mesure.adresseConfirmee()
}

/** La question peut-elle partir ? Sinon l'offre de l'essai s'ouvre, et la question reste écrite. */
export function peutPoser() {
  if (!visiteur.credit?.epuise) return true
  visiteur.offre = true
  mesure.offreOuverte('blocked_question')
  return false
}
