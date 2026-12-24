/* Rendre le focus quand ce qui l'avait quitte la page (une ligne supprimée, un
 * bouton remplacé) : sans cela, il tombe sur la page et le Tab suivant repart
 * du haut, loin de l'endroit où la personne travaillait. */

const ATTEIGNABLES = 'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]'

/** Le premier élément qu'on atteint par Tab dans `zone` (lien, bouton, champ). */
export const premierAtteignable = (zone) => zone?.querySelector(ATTEIGNABLES) || null

/** Le dernier élément affiché qu'on atteint par Tab avant `el`, dans l'ordre de la page. */
export function precedentAtteignable(el) {
  const avant = [...document.querySelectorAll(ATTEIGNABLES)]
    .filter((x) => x.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && x.getClientRects().length)
  return avant.at(-1) || null
}

/**
 * Rend le focus à `el` s'il est perdu : sur la page, ou encore dans `quitte`,
 * l'élément qui s'en va. Une fenêtre (confirmation, panneau) qui le tient
 * le rendra en se fermant à ce qui l'avait ouverte, peut-être disparu : on
 * passe après elle, une image après l'autre, tant qu'elle est là. Si elle l'a
 * rendu à un élément encore présent, il y reste.
 */
export function rendreFocus(el, quitte = null) {
  if (!el?.isConnected) return
  const actif = document.activeElement
  if (actif?.closest('[role="dialog"], [role="alertdialog"]')) {
    requestAnimationFrame(() => rendreFocus(el, quitte))
    return
  }
  if (!actif || actif === document.body || quitte?.contains(actif)) el.focus()
}
