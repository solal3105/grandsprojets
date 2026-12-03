import { reactive } from 'vue'
import { toast as annoncer } from 'vue-sonner'

/* Les messages et la fenêtre de confirmation de toute l'administration :
 * Diagnostic terrain les demande à admin/components/ui.js, qui les envoie ici
 * dès que le cadre est monté, et les écrans reçoivent les mêmes fonctions par
 * leur contexte. Les messages passent par Sonner ; une seule confirmation à
 * la fois. */
export const etat = reactive({ demande: null })

const DUREES = { error: 8000, warning: 6000 }

/** Affiche un message : success, error, warning ou info. */
export function toast(texte, type = 'info') {
  const montrer = annoncer[type] || annoncer.info
  montrer(String(texte ?? ''), { duration: DUREES[type] || 5000 })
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
