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
 * moment calme de dix minutes (mémoire, corrections déployées).
 *
 * Un rechargement n'a de sens que si la page peut revenir : sans réseau, ou
 * quand le site ne répond pas, le navigateur mettrait sa page d'erreur à la
 * place du stand, et elle ne revient pas seule. La page demande donc d'abord
 * l'accueil au site, une demande à la fois, et ne se recharge que s'il a
 * répondu et que le calme est toujours là. Sinon elle reste en place, et la
 * veille redemande à sa prochaine seconde, dès que le navigateur se dit en
 * ligne. */
import { onBeforeUnmount } from 'vue'
import { useCalme } from '@admin/tablette.js'

const VEILLE = { couche: 75, prevenir: 10, saisie: 45, liste: 45, reprise: 20, generation: 20 * 60 }
const RECHARGE = { apresMs: 3 * 3600 * 1000, calmeMs: 10 * 60 * 1000 }

/**
 * @param {object} options
 * @param {() => string|null} options.ouvert - ce qui est ouvert : 'generation', 'couche', 'saisie', 'liste' ou null
 * @param {(quoi: string) => void} options.refermer - le referme, sans geste
 * @param {object} options.rotation - la rotation des scènes
 * @param {() => string} options.accueil - l'adresse où repartir à neuf
 * @param {() => void} [options.geste] - prévenu de chaque geste
 * @param {boolean} [options.active] - faux dans le salon : c'est lui qui revient à la vidéo
 */
export function useVeille({ ouvert, refermer, rotation, accueil, geste = () => {}, active = true }) {
  const debut = Date.now()
  let erreur = false
  let demande = false

  // Rien d'ouvert, et assez de calme : après une erreur de script, ou après trois heures
  function aRecharger() {
    if (ouvert()) return false
    const secondes = calme.calme()
    // Un script en erreur ne doit jamais laisser l'écran figé : on repart à neuf
    return (erreur && secondes >= 60) || (Date.now() - debut >= RECHARGE.apresMs && secondes * 1000 >= RECHARGE.calmeMs)
  }

  async function recharger() {
    if (demande || !navigator.onLine) return
    demande = true
    try {
      const reponse = await fetch(accueil(), { cache: 'no-store' })
      if (reponse.ok && aRecharger()) window.location.replace(accueil())
    } catch { /* le site ne répond pas : la page reste en place */ } finally {
      demande = false
    }
  }

  function surGeste() {
    geste()
    if (!ouvert()) rotation.suspendre()
  }

  function tic() {
    if (!active) return
    const quoi = ouvert()
    if (quoi === 'generation') {
      if (calme.ecoule(VEILLE.generation)) refermer(quoi)
      return
    }
    if (quoi === 'couche') {
      if (calme.ecoule(VEILLE.couche, VEILLE.prevenir)) refermer(quoi)
      return
    }
    if (quoi) {
      if (calme.ecoule(VEILLE[quoi])) refermer(quoi)
      return
    }
    calme.rappel.value = 0
    const secondes = calme.calme()
    if (rotation.suspendue.value && secondes >= VEILLE.reprise) rotation.reprendre()
    if (aRecharger()) recharger()
  }

  const calme = useCalme({ surGeste, chaqueSeconde: tic })
  const surErreur = () => { erreur = true }
  window.addEventListener('error', surErreur)
  onBeforeUnmount(() => window.removeEventListener('error', surErreur))

  return {
    rappel: calme.rappel,
    toucher: calme.toucher,
    /** Les gestes faits dans un cadre de même origine (une carte, la génération) */
    brancher: calme.brancher,
  }
}
