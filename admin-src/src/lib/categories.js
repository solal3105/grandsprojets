/* Ce qu'un écran lit d'une catégorie de projets (table category_icons). */

import { couleurDonnee, iconeDonnee } from './presentation.js'

/** Le nom affiché, comme sur la carte : son libellé s'il en a un, sinon son nom, avec une majuscule. */
export function nomCategorie(categorie) {
  const nom = String(categorie?.label || categorie?.category || categorie || '')
  return nom.charAt(0).toUpperCase() + nom.slice(1)
}

/** Les réglages de tracé (couleur, épaisseur, pointillés, remplissage), jsonb ou chaîne. */
export function styleCategorie(categorie) {
  const brut = categorie?.category_styles
  if (!brut) return {}
  try { return typeof brut === 'string' ? JSON.parse(brut) : brut } catch { return {} }
}

/** La couleur de la catégorie, seulement si c'est une vraie couleur. */
export function couleurCategorie(categorie, repli = '') {
  return couleurDonnee(styleCategorie(categorie).color, repli)
}

/** La classe d'icône Font Awesome, nettoyée. */
export function iconeCategorie(categorie, repli = 'fa-solid fa-folder') {
  return iconeDonnee(categorie?.icon_class, repli)
}
