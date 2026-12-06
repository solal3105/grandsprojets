/* Le calendrier du rejeu d'une carte déjà prête. Sa durée suit le nombre de
 * projets : 17 s jusqu'à 2, 20 s pour 10, 32 s à partir de 40. Le survol a
 * une longueur fixe ; le reste est un DÉFILÉ : chaque carte tombe dans la
 * main puis s'envole un peu plus tard vers son point. La main ne tient ainsi
 * que trois ou quatre cartes à la fois, dont les titres restent lisibles,
 * même pour cinquante projets. */

export const dureeDuRejeu = (n) => Math.min(32000, Math.max(17000, 16000 + n * 400))

/* Le survol descend dans la rue : le vol, puis deux secondes sur place, le
 * temps que les bâtiments du projet s'allument */
const RYTHME = { pas: 4600, vol: 2600, fin: 1800 }
const INTRO = 1800
// Le temps passé par une carte dans la main
const SEJOUR = 1400

/**
 * @param {Array} items - les fiches publiées { title, lat, lng, geometry, cover }
 * @returns {object|null} le plan, `null` s'il n'y a rien à replacer
 */
export function planDuRejeu(items, { avecScene = true } = {}) {
  const fiches = (items || []).filter((p) => p?.title && Number.isFinite(p.lat) && Number.isFinite(p.lng))
  const n = fiches.length
  if (!n) return null
  const total = dureeDuRejeu(n)
  // Au survol, les projets les plus parlants : une emprise, puis une image
  const poids = (p) => (p.geometry ? 2 : 0) + (p.cover ? 1 : 0)
  const phares = fiches.slice().sort((a, b) => poids(b) - poids(a)).slice(0, n >= 6 ? 2 : 1)
  const survol = avecScene ? phares.length * RYTHME.pas + RYTHME.fin : 0
  const reste = Math.max(4000, total - INTRO - survol)
  const defile = Math.max(1000, reste * 0.9 - SEJOUR)
  const pas = defile / n
  return {
    items: fiches,
    phares,
    rythme: RYTHME,
    // La caméra se pose UNE fois sur l'ensemble, avant le premier envol
    cadrage: INTRO * 0.5,
    dureeCadrage: INTRO * 0.5 + Math.min(2400, SEJOUR + pas * 2),
    intro: INTRO,
    sejour: SEJOUR,
    chute: (i) => INTRO + i * pas,
    finDefile: INTRO + defile + SEJOUR,
    debutSurvol: INTRO + reste,
    // Au-delà d'une douzaine de projets, étiquettes et vignettes se recouvraient
    dense: n > 12,
  }
}
