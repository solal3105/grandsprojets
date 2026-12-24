/* Le champ en erreur d'un formulaire, après une tentative d'enregistrement :
 * il vient à l'écran et prend le focus, d'où le lecteur d'écran lit son
 * erreur (components/NoteChamp.vue). Un groupe (les pastilles d'une
 * catégorie, le tracé) donne le focus à sa première commande. */
const COMMANDE = 'input:not([type="hidden"]):not([type="file"]), textarea, button:not(:disabled), [tabindex="0"]'

/** Montre le champ en erreur et y porte le focus. */
export function montrerChampFautif(el) {
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  ;(el.matches(COMMANDE) ? el : el.querySelector(COMMANDE))?.focus({ preventScroll: true })
}
