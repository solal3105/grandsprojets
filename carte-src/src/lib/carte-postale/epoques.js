/* Les époques de la carte postale : le catalogue des fonds de l'IGN, du
 * XVIIIe siècle à aujourd'hui, est celui que partagent toutes nos cartes
 * (admin-src/src/lib/carte/epoques.js) ; ce module y ajoute les textes de
 * l'atelier (accroche, inscription du recto, suggestions). */

// Chemins relatifs, pas l'alias @admin : les essais lisent ce module dans Node
import { deLaCommune } from '../../../../admin-src/src/lib/texte.js'
import { EPOQUES, epoque } from '../../../../admin-src/src/lib/carte/epoques.js'

export { EPOQUES, epoque }

// L'époque qui ouvre l'atelier : un centre-bourg entouré de champs, là où il y a
// aujourd'hui des lotissements. C'est elle qui provoque la réaction.
export const EPOQUE_DE_DEPART = 'photo-1950'

/** L'année qu'on montre : celle de l'époque, ou l'année en cours pour le présent. */
export const anneeAffichee = (e, anneeCourante) => e?.annee || anneeCourante

/** L'âge de la carte, au moins un an ; `null` pour le présent. */
export const age = (e, anneeCourante) => (e?.annee ? Math.max(1, anneeCourante - e.annee) : null)

/** Les années qui séparent deux époques comparées. */
export const ecart = (a, b, anneeCourante) => Math.abs(anneeAffichee(a, anneeCourante) - anneeAffichee(b, anneeCourante))

/** Le nom court d'une époque comparée, dans la bascule des deux parties : sa période, ou « Aujourd'hui ». */
export const etiquette = (e) => (e?.annee ? e.periode : "Aujourd'hui")

/* Dans une inscription, qui passe à la ligne, une période ne se coupe jamais
 * (« 1950 - » puis « 1965 ») ni un âge : leurs espaces sont insécables, et le
 * trait d'union aussi (U+2011, le même dessin dans Geist), car le navigateur
 * coupe volontiers après un trait. Les noms de la bascule, sur une ligne, n'en
 * ont pas besoin, et les lecteurs d'écran les lisent tels quels. */
const insecable = (texte) => texte.replaceAll(' ', '\u00a0').replaceAll('-', '\u2011')
const ans = (n) => `${n}\u00a0an${n > 1 ? 's' : ''}`
// Dans une phrase, le présent s'écrit sans majuscule
const moment = (e) => (e.annee ? insecable(e.periode) : "aujourd'hui")
// Deux époques se disent dans l'ordre du temps, quel que soit leur côté sur la carte
const dansLOrdre = (a, b) => ((a.annee ?? Infinity) <= (b.annee ?? Infinity) ? [a, b] : [b, a])

/** L'accroche du bandeau, en deux lignes. Le présent n'a pas d'âge : la formule bascule ;
 * deux époques comparées comptent ce qui les sépare. */
export function accroche(e, anneeCourante, autre = null) {
  if (!e) return "Votre commune a une histoire.\nÀ vous d'écrire la suite."
  if (autre) return `${ans(ecart(e, autre, anneeCourante))} entre ces deux vues.\nÀ vous d'écrire la suite.`
  const n = age(e, anneeCourante)
  return n ? `Cette carte a ${ans(n)}.\nÀ vous d'écrire la suite.` : "Votre commune aujourd'hui.\nÀ vous d'écrire la suite."
}

/** L'inscription du recto selon un modèle, qui reste le même quand l'époque change.
 * Avec une seconde époque (`autre`), elle nomme les deux, ou ce qui les sépare. */
export function inscription(commune, e, modele, anneeCourante, autre = null) {
  const nom = commune || 'Votre commune'
  if (!e || modele === 'nom') return nom
  if (autre) {
    const [avant, apres] = dansLOrdre(e, autre)
    if (modele === 'ecart') return `${nom}, ${ans(ecart(avant, apres, anneeCourante))} plus tard`
    return `${nom}, ${moment(avant)} et ${moment(apres)}`
  }
  const periode = moment(e)
  if (modele === 'ciel') return `${nom} vue du ciel${e.annee ? `, ${periode}` : ''}`
  if (modele === 'souvenir') return `Souvenir ${deLaCommune(nom).join('')}, ${periode}`
  if (modele === 'age' && e.annee) return `${nom}, il y a ${ans(age(e, anneeCourante))}`
  return `${nom}, ${periode}`
}

/** Les inscriptions proposées, dans l'ordre d'utilité ; le présent n'a pas d'âge. */
export function suggestions(commune, e, anneeCourante, autre = null) {
  const modeles = !e ? ['nom'] : autre ? ['periode', 'ecart', 'nom'] : e.annee ? ['periode', 'ciel', 'age', 'souvenir'] : ['periode', 'ciel', 'nom']
  return modeles.map((id) => ({ id, texte: inscription(commune, e, id, anneeCourante, autre) }))
}
