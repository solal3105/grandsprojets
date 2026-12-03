/* La couleur principale d'un espace : sa forme, et ce qu'elle donne à lire. */

// La seule forme que la page enregistre : #rrggbb
export const HEX6 = /^#[0-9a-f]{6}$/i

/** Le contraste entre la couleur et le blanc, de 1 (aucun) à 21 (noir sur blanc). */
export function contrasteAvecBlanc(hex) {
  const canaux = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * canaux[0] + 0.7152 * canaux[1] + 0.0722 * canaux[2]
  return 1.05 / (luminance + 0.05)
}

/** Le texte le plus lisible sur cette couleur : le blanc, ou l'encre quand la
 * couleur est claire (les deux se valent vers 4,4:1 avec le blanc). */
export function texteSur(hex) {
  return contrasteAvecBlanc(hex) >= 4.4 ? '#ffffff' : 'oklch(0.145 0 0)'
}
