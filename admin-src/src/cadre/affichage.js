import { reactive } from 'vue'

/* Les messages et la fenêtre de confirmation de toute l'administration quand
 * son cadre est en Vue : l'ancien code (admin/components/ui.js) les envoie ici
 * dès que le cadre est monté, et les écrans en Vue reçoivent les mêmes
 * fonctions par leur contexte. Une file de messages, une confirmation à la fois. */
export const etat = reactive({ messages: [], demande: null })

const DUREES = { error: 8000, warning: 6000 }
const PLAFOND = 4
let numero = 0

/** Affiche un message (success, error, warning, info) et le retire après quelques secondes. */
export function toast(texte, type = 'info') {
  const id = ++numero
  etat.messages.push({ id, texte: String(texte ?? ''), type })
  if (etat.messages.length > PLAFOND) etat.messages.shift()
  setTimeout(() => retirer(id), DUREES[type] || 5000)
}

export function retirer(id) {
  const i = etat.messages.findIndex((m) => m.id === id)
  if (i >= 0) etat.messages.splice(i, 1)
}

/** Demande une confirmation ; la promesse rend true si la personne confirme. */
export function confirm({ title, message = '', confirmLabel = 'Confirmer', danger = false }) {
  // Une nouvelle demande remplace celle qui attendait encore : la première vaut un refus
  etat.demande?.repondre(false)
  return new Promise((resolve) => {
    let repondu = false
    etat.demande = {
      titre: title,
      texte: message,
      bouton: confirmLabel,
      danger,
      repondre(oui) {
        if (repondu) return
        repondu = true
        etat.demande = null
        resolve(oui)
      },
    }
  })
}
