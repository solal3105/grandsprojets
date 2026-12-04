/* Le stand dans le cadre de l'écran du salon (/video, ?kiosk=1&salon=1) :
 * la barre du salon porte le seul bouton de retour, le titre et « Emporter
 * cette carte ». Les deux pages se parlent par postMessage, même origine :
 *
 * - la page envoie `{ type: 'salon:etat', niveau, titre?, retour?, action?,
 *   attente? }` à chaque changement (`retour` est le libellé du bouton,
 *   `attente` une construction en cours, que le salon ne referme pas) ;
 * - elle envoie `{ type: 'salon:geste' }` à chaque geste, au plus un par
 *   seconde : c'est ce qui retient le salon ;
 * - le salon envoie `{ type: 'salon:retour' }` (fermer ce qui est ouvert, du
 *   plus haut au plus bas) et `{ type: 'salon:action' }` (ouvrir ou fermer
 *   le panneau pour emporter la carte). */
import { onBeforeUnmount, watch } from 'vue'
import { SALON } from '@/lib/cartes/stand.js'

function poster(message) {
  try {
    window.parent.postMessage(message, window.location.origin)
  } catch { /* cadre détaché : plus personne à prévenir */ }
}

/**
 * @param {object} options
 * @param {import('vue').ComputedRef<object>} options.etat - ce que la barre du salon doit montrer
 * @param {() => void} options.reculer - fermer ce qui est ouvert, du plus haut au plus bas
 * @param {() => void} options.action - l'action de la barre (emporter la carte)
 */
export function useSalon({ etat, reculer, action }) {
  let dernierGeste = 0
  if (!SALON) return { geste: () => {} }

  watch(etat, (e) => poster({ type: 'salon:etat', ...e }), { immediate: true, deep: true })

  const ecouter = (e) => {
    if (e.source !== window.parent || e.origin !== window.location.origin) return
    if (e.data?.type === 'salon:retour') reculer()
    else if (e.data?.type === 'salon:action') action()
  }
  window.addEventListener('message', ecouter)
  onBeforeUnmount(() => window.removeEventListener('message', ecouter))

  return {
    geste() {
      const t = Date.now()
      if (t - dernierGeste < 1000) return
      dernierGeste = t
      poster({ type: 'salon:geste' })
    },
  }
}
