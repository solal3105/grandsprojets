import DemoLive from './DemoLive.vue'

/* Ce que la vitrine montre pour chaque module qui a un espace public.
 *
 * Quatre modules sont montres EN DIRECT : l'outil lui-meme, dans une iframe,
 * a l'adresse que porte leur fiche (`demo` dans data/modules.js). Trois
 * ouvrent une ville de demonstration sur le bon module, Chantiers ouvre son
 * espace de travail, dont l'accueil propose une demonstration sans compte.
 * Rien a maintenir, rien qui puisse diverger du produit.
 *
 * Le Diagnostic n'en a pas : sa page presente l'assistant par ses captures. */
export const showcases = {
  carte: DemoLive,
  travaux: DemoLive,
  participer: DemoLive,
  chantiers: DemoLive,
}
