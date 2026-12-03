/* Une ombre (shadow DOM) ignore deux sortes de règles de sa feuille : les
 * @property, que Tailwind 4 déclare pour ses ombres, anneaux, flous et
 * transformations, et les @font-face, ici celles de Geist. Déclarées dans la
 * page, elles valent pour toutes les ombres : on les y recopie une fois, à la
 * première feuille chargée. La page de l'administration y gagne aussi la police. */
const ID = 'op-regles-globales'

export function recopierReglesGlobales(feuille) {
  if (document.getElementById(ID)) return
  let regles
  try { regles = [...feuille.cssRules] } catch { return }
  const texte = regles
    .filter((r) => r instanceof CSSPropertyRule || r instanceof CSSFontFaceRule)
    .map((r) => r.cssText)
    .join('\n')
  if (!texte) return
  const style = document.createElement('style')
  style.id = ID
  style.textContent = texte
  document.head.appendChild(style)
}
