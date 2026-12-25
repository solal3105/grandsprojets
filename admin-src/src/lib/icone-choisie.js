/* L'icône d'un module dans un espace. Un module arrive avec une icône de
 * départ, enregistrée dans sa ligne (city_modules.icon_class). Tant que
 * l'espace n'en a pas choisi une autre, on montre celle de la gamme
 * (components/IconeModule.vue) ; dès qu'il en choisit une, on montre la sienne. */

/** L'icône de départ de chaque module, celle qu'enregistre son ajout. */
export const ICONES_DE_DEPART = {
  carte: 'fa-solid fa-map',
  travaux: 'fa-solid fa-helmet-safety',
  participer: 'fa-solid fa-bullhorn',
  diagnostic: 'fa-solid fa-magnifying-glass-chart',
}

// Le dessin seul : « fas fa-map » et « fa-solid fa-map » sont la même icône
const dessin = (classe) => String(classe || '').trim().split(/\s+/).pop()

/** Le module garde-t-il l'icône de la gamme dans cet espace ? */
export function iconeDeLaGamme(cle, classe) {
  const depart = ICONES_DE_DEPART[cle]
  return Boolean(depart) && (!classe || dessin(classe) === dessin(depart))
}
