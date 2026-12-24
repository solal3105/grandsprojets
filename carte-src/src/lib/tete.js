/* La tête de la page quand on navigue sans recharger : titre, description,
 * icône de l'espace et titre de niveau 1 masqué (`entete`, ce que dit la page,
 * sans la marque du titre de l'onglet). Les edge functions posent les mêmes
 * pour les robots (titres-pages.mjs). */
const ICONE_PAR_DEFAUT = '/img/logos/favicon.png'

export function poserTete({ titre, entete, description, favicon } = {}) {
  if (titre) document.title = titre
  const h1 = document.querySelector('h1.visually-hidden')
  if (entete && h1) h1.textContent = entete
  if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  const lien = document.querySelector('link[rel="icon"]')
  if (lien) lien.href = favicon || ICONE_PAR_DEFAUT
}
