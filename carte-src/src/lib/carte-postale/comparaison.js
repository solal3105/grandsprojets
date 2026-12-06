/* Deux époques sur la même carte postale : la seconde se pose au-dessus de la
 * première et ne se montre que dans sa part, à droite d'un curseur ou dans un
 * cercle. La part se règle à l'écran et se reproduit sur le papier : elle se
 * dit en fractions de la photo (x de sa largeur, y de sa hauteur, le rayon de
 * sa largeur), les mêmes pour l'aperçu et pour l'image imprimée. Rien n'y
 * nomme les époques : l'inscription le fait (choix de Solal, 06/12/2026).
 *
 * Le curseur reste entre 30 et 70 % de la largeur : au-delà, on ne compare
 * plus. Le cercle reste entier dans la photo, à la marge du texte de la carte. */
import { FORMAT } from './format.js'

/** Les deux façons de comparer : le nom de chaque partie, la première époque
 * d'abord, et le geste qui règle la part. */
export const COMPARAISONS = Object.freeze({
  curseur: {
    libelle: 'Curseur',
    parties: ['À gauche', 'À droite'],
    geste: 'Glissez le trait pour partager la carte.',
  },
  cercle: {
    libelle: 'Cercle',
    parties: ['Autour', 'Dans le cercle'],
    geste: 'Glissez le cercle pour le placer, et son point pour changer sa taille.',
  },
})

/** Les parts de départ : la carte coupée en deux, ou un grand cercle un peu au-dessus du centre. */
export const PARTS = Object.freeze({ curseur: { x: 0.5 }, cercle: { x: 0.5, y: 0.45, r: 0.3 } })

/** Les bornes du curseur et du rayon du cercle, en fractions de la largeur. */
export const BORNES = Object.freeze({ curseur: [0.3, 0.7], rayon: [0.16, 0.42] })

const entre = (v, [min, max]) => Math.min(max, Math.max(min, v))

/** La part ramenée dans ses bornes ; `rapport` est la hauteur de la photo sur sa largeur. */
export function borner(forme, part, rapport) {
  if (forme === 'curseur') return { x: entre(part.x, BORNES.curseur) }
  const r = entre(part.r, BORNES.rayon)
  const bord = r + FORMAT.marge
  return { x: entre(part.x, [bord, 1 - bord]), y: entre(part.y, [bord / rapport, 1 - bord / rapport]), r }
}

/** La découpe de la seconde époque à l'écran (CSS `clip-path`), sur une photo
 * large de `largeur` pixels. Fermée, elle ne montre rien : le rideau est tiré à
 * droite, le cercle n'a pas de rayon. Elle s'ouvre de là. */
export function decoupe(forme, part, largeur, ouverte) {
  if (forme === 'curseur') return `inset(0 0 0 ${ouverte ? part.x * 100 : 100}%)`
  if (forme === 'cercle') return `circle(${ouverte ? part.r * largeur : 0}px at ${part.x * 100}% ${part.y * 100}%)`
  return 'inset(0 0 0 100%)'
}
