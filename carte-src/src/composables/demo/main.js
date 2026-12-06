/* La main de cartes : chaque projet repéré pendant la lecture tombe en carte
 * dans l'établi, la plus neuve devant (la rangée n'en montre que les plus
 * récentes, MainDeCartes.vue). Trois sorts, aux trois moments où ils se
 * décident : à la vérification les doublons sont jetés, à la localisation la
 * carte s'envole vers son point sur la carte, à la fin ce qui reste (sans
 * adresse fiable) part au rebut.
 *
 * Arrivées et départs passent par des files cadencées : quand une vague de
 * lecture livre dix projets d'un coup, les cartes tombent quand même une par
 * une, et l'œil suit chacune. */
import { onBeforeUnmount, ref } from 'vue'

const ENTREE_MS = 420
const SORTIE_MS = 520
const VOL_MS = 950
// Une carte marquée de son sort se retire à l'image suivante : la rangée a eu le temps de lui donner sa sortie
const MARQUE_MS = 40

// Deux titres qui ne diffèrent que par les accents ou la casse désignent la même carte
export const cleDe = (titre) => String(titre || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export function useMain() {
  // { cle, titre, domaine, arrivee (horodatage), sort: null | 'jetee' | 'envolee' }
  const cartes = ref([])
  // Les cartes en vol vers leur point : { cle, titre, domaine, de: DOMRect, vers: { x, y } }
  const vols = ref([])
  const arrivees = []
  const departs = []
  let minuteurArrivee = 0
  let minuteurDepart = 0
  const minuteurs = new Set()
  const plus = (ms, fn) => { const t = setTimeout(() => { minuteurs.delete(t); fn() }, ms); minuteurs.add(t) }

  function arriveeSuivante() {
    if (minuteurArrivee) return
    const carte = arrivees.shift()
    if (!carte) return
    cartes.value = [...cartes.value, { ...carte, arrivee: Date.now(), sort: null }]
    minuteurArrivee = setTimeout(() => { minuteurArrivee = 0; arriveeSuivante() }, ENTREE_MS)
  }

  // Le sort d'une carte se marque d'abord, puis elle se retire : sa sortie dépend de lui
  function retirer(cle, sort) {
    // Encore dans la file, elle n'arrivera pas
    const enFile = arrivees.findIndex((c) => c.cle === cle)
    if (enFile >= 0) arrivees.splice(enFile, 1)
    if (!cartes.value.some((c) => c.cle === cle)) return
    cartes.value = cartes.value.map((c) => (c.cle === cle ? { ...c, sort } : c))
    plus(MARQUE_MS, () => { cartes.value = cartes.value.filter((c) => c.cle !== cle) })
  }

  function departSuivant() {
    if (minuteurDepart) return
    const cle = departs.shift()
    if (!cle) return
    const posee = cartes.value.some((c) => c.cle === cle)
    retirer(cle, 'jetee')
    // Une carte encore en file n'a pas de chute à montrer : la suivante part aussitôt
    if (!posee) return departSuivant()
    minuteurDepart = setTimeout(() => { minuteurDepart = 0; departSuivant() }, SORTIE_MS)
  }

  // Ce qui part se jette dans cet ordre : la file d'abord, puis les plus récentes, celles que montre la rangée
  const parOrdreDeDepart = () => [...arrivees, ...[...cartes.value].reverse()]

  function jeter(cle) {
    if (departs.includes(cle)) return
    departs.push(cle)
    departSuivant()
  }

  onBeforeUnmount(vider)

  function vider() {
    arrivees.length = 0
    departs.length = 0
    clearTimeout(minuteurArrivee)
    clearTimeout(minuteurDepart)
    minuteurArrivee = 0
    minuteurDepart = 0
    for (const t of minuteurs) clearTimeout(t)
    minuteurs.clear()
    cartes.value = []
    vols.value = []
  }

  return {
    cartes,
    vols,
    /** Un projet repéré : sa carte tombe dans la main (`domaine` : le site qui le décrit). */
    ajouter(titre, domaine = '') {
      if (!titre) return
      const cle = cleDe(titre)
      if (cartes.value.some((c) => c.cle === cle) || arrivees.some((c) => c.cle === cle)) return
      arrivees.push({ cle, titre, domaine })
      arriveeSuivante()
    },
    /** La vérification a rendu sa liste : toute carte absente des titres retenus était un doublon. */
    garderSeulement(titres) {
      const retenus = new Set(titres.map(cleDe))
      for (const c of parOrdreDeDepart()) if (!retenus.has(c.cle)) jeter(c.cle)
    },
    /**
     * Le projet est localisé : sa carte quitte la main et vole jusqu'à `vers`
     * (position à l'écran), d'où `de` (le rectangle de la carte dans la main).
     */
    envoler(titre, de, vers) {
      const cle = cleDe(titre)
      const carte = cartes.value.find((c) => c.cle === cle)
      if (!carte) return
      retirer(cle, 'envolee')
      if (!de || !vers) return
      const vol = { ...carte, de, vers, numero: Math.random() }
      vols.value = [...vols.value, vol]
      // Le tableau réactif rend chaque vol sous un mandataire de Vue : il se reconnaît à son numéro, pas à l'objet
      plus(VOL_MS, () => { vols.value = vols.value.filter((v) => v.numero !== vol.numero) })
    },
    /** Fin de la localisation : ce qui reste n'a pas d'emplacement fiable. */
    jeterLeReste() {
      for (const c of parOrdreDeDepart()) jeter(c.cle)
    },
    /** Pose une carte tout de suite, sans file (rejeu d'une carte déjà prête). */
    poser(titre) {
      const cle = cleDe(titre)
      if (!cartes.value.some((c) => c.cle === cle)) cartes.value = [...cartes.value, { cle, titre, domaine: '', arrivee: Date.now(), sort: null }]
    },
    vider,
  }
}
