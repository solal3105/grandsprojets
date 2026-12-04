/* Les couleurs que MapLibre doit recevoir en clair : il ne lit ni les
 * variables CSS ni oklch. La couleur d'un module est lue dans la feuille
 * (preset partagé), convertie par le navigateur. */
let toile = null

/** La valeur d'une variable CSS de la page, en « rgb(r, g, b) ». */
export function couleurDuTheme(variable) {
  const valeur = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  if (!valeur) return '#737373'
  toile ||= new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  toile.clearRect(0, 0, 1, 1)
  toile.fillStyle = valeur
  toile.fillRect(0, 0, 1, 1)
  const [r, g, b] = toile.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}

export { texteSur } from '@admin/couleur.js'
