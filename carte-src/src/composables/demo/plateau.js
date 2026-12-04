/* Le plateau : la seule voix de l'écran pendant la génération. Une
 * information à la fois, cadencée pour être lue : l'ACTIVITÉ de l'instant
 * (page lue, projet placé, article rédigé), ou la PREUVE, la phrase exacte
 * relevée dans la source, prioritaire et montrée plus longtemps.
 *
 * Les activités ne s'empilent jamais : la plus récente remplace celle qui
 * attendait, une rafale de cinq pages ne fait passer qu'un titre. Un
 * changement d'étape vide l'attente : le plateau parle de l'étape en cours. */
import { onBeforeUnmount, shallowRef } from 'vue'

const ACTIVITE_MS = 2400
const PREUVE_MS = 4800

export function usePlateau() {
  const actuel = shallowRef(null)
  let preuves = []
  let activite = null
  let occupe = false
  let minuteur = 0
  let numero = 0

  function suivant() {
    const preuve = preuves.shift() || null
    const item = preuve || activite
    if (!preuve) activite = null
    if (!item) { occupe = false; return }
    occupe = true
    actuel.value = { ...item, preuve: Boolean(preuve), cle: ++numero }
    clearTimeout(minuteur)
    minuteur = setTimeout(suivant, preuve ? PREUVE_MS : ACTIVITE_MS)
  }

  onBeforeUnmount(() => clearTimeout(minuteur))

  return {
    actuel,
    /** Ce que la machine fait à l'instant : `icone` (nom), `texte`, `meta`, `image` (logo ou favicon). */
    activite(icone, texte, meta = '', image = '') {
      if (!texte) return
      activite = { icone, texte, meta, image }
      if (!occupe) suivant()
    },
    /** La phrase exacte relevée dans une source (`media` : son site). */
    preuve(texte, media) {
      if (!texte) return
      preuves.push({ icone: 'citation', texte, meta: `relevé sur ${media || 'une source publique'}` })
      while (preuves.length > 2) preuves.shift()
      if (!occupe) suivant()
    },
    oublierAttente() {
      preuves = []
      activite = null
    },
    /** Pose tout de suite une phrase, sans file (départ d'une génération). */
    annoncer(icone, texte) {
      clearTimeout(minuteur)
      preuves = []
      activite = null
      occupe = false
      actuel.value = { icone, texte, meta: '', image: '', preuve: false, cle: ++numero }
    },
    vider() {
      clearTimeout(minuteur)
      preuves = []
      activite = null
      occupe = false
      actuel.value = null
    },
  }
}
