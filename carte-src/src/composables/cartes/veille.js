/* La veille du stand : un seul minuteur, une fois par seconde, qui regarde
 * depuis combien de temps personne n'a touché l'écran et referme ce qui doit
 * l'être. Les gestes faits dans une carte ouverte ou dans l'écran de
 * génération comptent aussi (`brancher`).
 *
 * | Ce qui est ouvert                  | Sans geste | Ce qui se passe                         |
 * | une carte                          | 75 s       | rappel à 10 s de la fin, puis l'accueil |
 * | la saisie, la liste des communes   | 45 s       | retour à l'accueil                      |
 * | une scène retenue par un geste     | 20 s       | la rotation repart, depuis l'accueil    |
 * | l'écran de génération              | 20 min     | filet seul : cet écran rend la main     |
 *
 * Deux garde-fous de plus : un script en erreur recharge l'accueil après une
 * minute de calme, et après trois heures la page se recharge au premier
 * moment calme de dix minutes (mémoire, corrections déployées). */
import { onBeforeUnmount, ref } from 'vue'

const VEILLE = { couche: 75, prevenir: 10, saisie: 45, liste: 45, reprise: 20, generation: 20 * 60 }
const RECHARGE = { apresMs: 3 * 3600 * 1000, calmeMs: 10 * 60 * 1000 }
const GESTES = ['pointerdown', 'keydown', 'wheel', 'touchstart']

/**
 * @param {object} options
 * @param {() => string|null} options.ouvert - ce qui est ouvert : 'generation', 'couche', 'saisie', 'liste' ou null
 * @param {(quoi: string) => void} options.refermer - le referme, sans geste
 * @param {object} options.rotation - la rotation des scènes
 * @param {() => void} options.recharger - repart à neuf
 * @param {() => void} [options.geste] - prévenu de chaque geste
 * @param {boolean} [options.active] - faux dans le salon : c'est lui qui revient à la vidéo
 */
export function useVeille({ ouvert, refermer, rotation, recharger, geste = () => {}, active = true }) {
  // Secondes avant le retour à l'accueil, montrées dans le rappel (0 : pas de rappel)
  const rappel = ref(0)
  let dernierGeste = Date.now()
  const debut = Date.now()
  let erreur = false

  function toucher() {
    dernierGeste = Date.now()
    rappel.value = 0
    geste()
    if (!ouvert()) rotation.suspendre()
  }

  function tic() {
    if (!active) return
    const calme = (Date.now() - dernierGeste) / 1000
    const quoi = ouvert()
    if (quoi === 'generation') {
      if (calme >= VEILLE.generation) refermer(quoi)
      return
    }
    if (quoi === 'couche') {
      const reste = VEILLE.couche - calme
      if (reste <= 0) { rappel.value = 0; refermer(quoi) } else rappel.value = reste <= VEILLE.prevenir ? Math.ceil(reste) : 0
      return
    }
    rappel.value = 0
    if (quoi) {
      if (calme >= VEILLE[quoi]) refermer(quoi)
      return
    }
    if (rotation.suspendue.value && calme >= VEILLE.reprise) rotation.reprendre()
    // Un script en erreur ne doit jamais laisser l'écran figé : on repart à neuf
    if (erreur && calme >= 60) recharger()
    if (Date.now() - debut >= RECHARGE.apresMs && calme * 1000 >= RECHARGE.calmeMs) recharger()
  }

  const surErreur = () => { erreur = true }
  GESTES.forEach((g) => window.addEventListener(g, toucher, { passive: true, capture: true }))
  window.addEventListener('error', surErreur)
  const minuteur = setInterval(tic, 1000)
  onBeforeUnmount(() => {
    clearInterval(minuteur)
    GESTES.forEach((g) => window.removeEventListener(g, toucher, { capture: true }))
    window.removeEventListener('error', surErreur)
  })

  return {
    rappel,
    toucher,
    /** Les gestes faits dans un cadre de même origine (une carte, la génération) */
    brancher(doc) {
      try {
        GESTES.forEach((g) => doc.addEventListener(g, toucher, { passive: true, capture: true }))
      } catch { /* document inaccessible : la veille compte sans lui */ }
    },
  }
}
