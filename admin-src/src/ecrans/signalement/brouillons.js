import { store } from '@/lib/store.js'
import { garder, lire } from '@/lib/stockage.js'

/* Les réponses commencées à l'habitant, par signalement, le temps de l'onglet :
 * fermer la fiche, en ouvrir une autre ou recharger la page (un téléphone
 * recharge souvent l'onglet resté en arrière-plan) ne les perd pas. Un envoi
 * réussi efface la sienne, fermer l'onglet les efface toutes. Elles sont au
 * compte qui les a écrites : sur le poste partagé d'une mairie, le collègue
 * qui se connecte ensuite dans le même onglet ne les retrouve pas sous son
 * nom. Un stockage refusé (navigation privée) les garde en mémoire, jusqu'au
 * rechargement. */
const cle = () => `adm-signalement-brouillons:${store.user?.id}`

function lireOnglet() {
  try { return Object.entries(JSON.parse(lire(cle(), 'session')) || {}) } catch { return [] }
}

const brouillons = new Map(lireOnglet())

const ecrireOnglet = () => garder(cle(), JSON.stringify(Object.fromEntries(brouillons)), 'session')

/** Le brouillon d'un signalement, { statut, message }, s'il en a un. */
export const brouillonDe = (id) => brouillons.get(id)

export function garderBrouillon(id, brouillon) {
  brouillons.set(id, brouillon)
  ecrireOnglet()
}

export function oublierBrouillon(id) {
  if (brouillons.delete(id)) ecrireOnglet()
}
