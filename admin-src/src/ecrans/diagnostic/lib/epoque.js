/**
 * Remonter le temps sur la carte du diagnostic : l'époque de la vue d'une
 * conversation (useConversation), prise dans le catalogue des fonds de l'IGN
 * que partagent nos cartes (lib/carte/epoques.js). La carte montre alors la
 * photographie ou la carte ancienne de cette époque sur la photo
 * d'aujourd'hui (fond.js, vue-carte.js), et un curseur fait passer de l'une à
 * l'autre (carte/CurseurEpoque.vue).
 *
 * Ces images sont un témoin qu'on regarde, pas une donnée : rien n'y est
 * compté. Chaque époque dit donc sa limite (couverture, finesse, datation).
 *
 * Module sans alias ni navigateur : ses essais le lisent dans Node.
 */
import { CREDIT_IGN, EPOQUES_PASSEES, nomEpoque } from '../../../lib/carte/epoques.js'

/** Les époques proposées, de la plus ancienne à la plus récente : leur nom entier et leur limite. */
export const EPOQUES_PROPOSEES = EPOQUES_PASSEES.map((e) => ({ id: e.id, nom: nomEpoque(e), limite: e.limite }))

/** L'époque que la vue demande, dans le catalogue ; rien pour aujourd'hui ou pour une époque inconnue de la page. */
export const epoqueDeLaVue = (vue = {}) => EPOQUES_PASSEES.find((e) => e.id === vue.epoque) || null

/** La part de l'époque dans l'image (de 0, aujourd'hui, à 1, l'époque seule), bornée. */
export const partBornee = (part) => (Number.isFinite(part) ? Math.min(1, Math.max(0, part)) : 1)

/** Les crans du curseur : de 0 (l'époque seule) à 100 (aujourd'hui seul), le temps allant de gauche à droite. */
export const cranDeLaPart = (part) => Math.round((1 - partBornee(part)) * 100)
export const partDuCran = (cran) => partBornee(1 - Number(cran) / 100)

/** L'époque nommée avec son auteur : ce que la carte affiche dès qu'elle montre une image de l'IGN, grande (son curseur) ou réduite dans le fil d'un téléphone. */
export const creditDeLEpoque = (e) => `${nomEpoque(e)} · ${CREDIT_IGN}`

/** Ce que le curseur montre, en mots : pour son nom et pour qui ne le voit pas. */
export function lectureDuCurseur(e, part) {
  const p = partBornee(part)
  return {
    nom: nomEpoque(e),
    periode: e.periode,
    montre: p === 1 ? e.periode : p === 0 ? "Aujourd'hui" : `Entre ${e.periode} et aujourd'hui`,
  }
}
