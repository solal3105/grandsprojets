/* La tête de la page quand on navigue sans recharger : titre, description et
 * icône de l'espace. Les edge functions posent les mêmes pour les robots
 * (titres-pages.mjs). */
const ICONE_PAR_DEFAUT = '/img/logos/favicon.png'

export function poserTete({ titre, description, favicon } = {}) {
  if (titre) document.title = titre
  if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  const lien = document.querySelector('link[rel="icon"]')
  if (lien) lien.href = favicon || ICONE_PAR_DEFAUT
}
