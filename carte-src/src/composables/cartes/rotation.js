/* La rotation du stand : l'accueil, trois communes tirées au sort dans la
 * vitrine, puis en alternance « comment la carte se construit » et la
 * Métropole de Lyon. Une seule chaîne de minuteurs. Un geste du visiteur
 * retient la scène en cours, le temps qu'il lise ; reprendre, c'est toujours
 * repartir de l'accueil.
 *
 * Le ciel donne le tempo : une commune ne s'affiche qu'une fois sa vue
 * aérienne prête, et celle de la scène suivante se précharge pendant qu'on
 * lit la scène en cours. */
import { ref, shallowRef } from 'vue'

// Durée d'affichage des scènes (ms)
export const DUREES = { accueil: 15000, ville: 12000, comment: 11000 }

function melanger(a) {
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function prechargerPhotos(v) {
  for (const f of v.fiches.slice(0, 3)) {
    if (!f.image) continue
    const img = new Image()
    img.decoding = 'async'
    img.src = f.image
  }
}

/**
 * @param {object} options
 * @param {import('vue').Ref} options.ciel - le composant CielAerien
 * @param {() => object[]} options.vitrine - les communes mises en scène
 * @param {() => object|null} options.lyon - l'espace de démonstration
 */
export function useRotation({ ciel, vitrine, lyon }) {
  const scene = shallowRef({ type: 'accueil', cle: 'accueil' })
  const programme = shallowRef([])
  const position = ref(0)
  const suspendue = ref(false)
  const arretee = ref(true)

  let minuteur = 0
  let tour = 0
  let paquet = []
  let jeton = 0
  let numero = 0

  function piocher(n) {
    const sortie = []
    while (sortie.length < n) {
      if (!paquet.length) paquet = melanger(vitrine().slice())
      if (!paquet.length) break
      sortie.push(paquet.shift())
    }
    return sortie
  }

  function nouveauProgramme() {
    const suite = [{ type: 'accueil' }, ...piocher(3).map((ville) => ({ type: 'ville', ville }))]
    const l = lyon()
    suite.push(tour % 2 === 1 && l ? { type: 'ville', ville: l } : { type: 'comment' })
    tour += 1
    return suite
  }

  /** Pose une scène : le ciel d'abord (attendu pour une commune), le texte ensuite */
  async function montrer(s, mien = jeton) {
    if (s.type === 'ville') {
      const posee = await ciel.value?.versVille(s.ville)
      if (posee === false || mien !== jeton) return false
    } else {
      ciel.value?.versFrance()
    }
    numero += 1
    scene.value = { ...s, cle: `${s.type}-${s.ville?.slug || ''}-${numero}` }
    return true
  }

  async function avancer() {
    if (!programme.value.length || position.value >= programme.value.length - 1) {
      programme.value = nouveauProgramme()
      position.value = 0
    } else {
      position.value += 1
    }
    const s = programme.value[position.value]
    const suivante = programme.value[position.value + 1]
    if (suivante?.type === 'ville') {
      ciel.value?.precharger(suivante.ville)
      prechargerPhotos(suivante.ville)
    }
    const mien = ++jeton
    await montrer(s, mien)
    // Une pause ou un arrêt survenu pendant l'attente de l'image l'emporte
    if (mien !== jeton || arretee.value || suspendue.value) return
    minuteur = setTimeout(avancer, DUREES[s.type] || 10000)
  }

  function demarrer() {
    clearTimeout(minuteur)
    arretee.value = false
    suspendue.value = false
    programme.value = []
    avancer()
  }

  function arreter() {
    clearTimeout(minuteur)
    arretee.value = true
    suspendue.value = false
    jeton += 1
  }

  return {
    scene,
    programme,
    position,
    suspendue,
    arretee,
    demarrer,
    arreter,
    // Un geste du visiteur : la scène en cours reste, le temps qu'il lise
    // (une scène en train d'arriver finit d'arriver, la suivante attendra)
    suspendre() {
      if (arretee.value || suspendue.value) return
      clearTimeout(minuteur)
      suspendue.value = true
    },
    reprendre() {
      if (arretee.value || suspendue.value) demarrer()
    },
    /** Montre une scène hors rotation (vérifications de mise en page) */
    forcer(s) {
      arreter()
      return montrer(s, jeton)
    },
  }
}
