/* La page ouverte se dit à qui ne voit pas l'écran. Son titre, celui que
 * porte son en-tête (components/EnTete.vue), devient celui de l'onglet du
 * navigateur ; à défaut d'en-tête, c'est le nom de sa section dans le menu.
 * Après un changement de page, le focus va sur ce titre dès qu'il paraît :
 * le lecteur d'écran l'annonce, et le clavier repart du haut de la page au
 * lieu du menu. Le focus reste où il est s'il est déjà dans la page (un
 * onglet de la section, un champ). Le lien « Aller au contenu », premier
 * arrêt du clavier, mène au même titre. */

// Le nom de l'administration, celui que l'onglet porte à l'ouverture (index.html)
const NOM = 'Administration - Open Projets'
// Le conteneur de la page ouverte, posé par le cadre (App.vue)
export const PAGE = 'adm-page'

let nouvelle = false

/** Le titre de l'onglet : celui de la page, suivi du nom de l'administration. */
export function nommerOnglet(titre) {
  document.title = titre ? `${titre} - ${NOM}` : NOM
}

/** Le routeur vient d'ouvrir une autre page : son titre prendra le focus en paraissant. */
export function pageNouvelle() {
  nouvelle = true
}

/** Le titre d'une page vient de paraître : il prend le focus si une nouvelle page l'attendait. */
export function titreParu(titre) {
  if (!nouvelle) return
  nouvelle = false
  const ici = document.activeElement
  if (ici && ici !== document.body && document.getElementById(PAGE)?.contains(ici)) return
  titre.focus({ preventScroll: true })
}

/** Le lien d'évitement : le focus va au titre de la page, ou à la page elle-même. */
export function allerAuContenu() {
  const page = document.getElementById(PAGE)
  ;(page?.querySelector('h1') || page)?.focus()
}
