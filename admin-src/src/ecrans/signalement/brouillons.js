/* Les réponses commencées à l'habitant, par signalement, le temps de l'onglet :
 * fermer la fiche, en ouvrir une autre ou recharger la page (un téléphone
 * recharge souvent l'onglet resté en arrière-plan) ne les perd pas. Un envoi
 * réussi efface la sienne, fermer l'onglet les efface toutes. Un stockage
 * refusé (navigation privée) les garde en mémoire, jusqu'au rechargement. */
const CLE = 'adm-signalement-brouillons'

function lireOnglet() {
  try { return Object.entries(JSON.parse(sessionStorage.getItem(CLE)) || {}) } catch { return [] }
}

const brouillons = new Map(lireOnglet())

function ecrireOnglet() {
  try { sessionStorage.setItem(CLE, JSON.stringify(Object.fromEntries(brouillons))) } catch { /* stockage refusé : la mémoire suffit */ }
}

/** Le brouillon d'un signalement, { statut, message }, s'il en a un. */
export const brouillonDe = (id) => brouillons.get(id)

export function garderBrouillon(id, brouillon) {
  brouillons.set(id, brouillon)
  ecrireOnglet()
}

export function oublierBrouillon(id) {
  if (brouillons.delete(id)) ecrireOnglet()
}
