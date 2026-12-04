/* Les pages de la section Signalement (routes de src/router.js) :
 *   /admin/participer/              la file des signalements
 *   /admin/participer/categories/   ce que les habitants peuvent signaler (administrateurs)
 *   /admin/participer/statuts/      les mots et les couleurs des statuts (administrateurs)
 *   /admin/participer/config/       les réglages du module (administrateurs) */
export const PAGES = {
  file: { name: 'signalement-file' },
  categories: { name: 'signalement-categories' },
  statuts: { name: 'signalement-statuts' },
  reglages: { name: 'signalement-reglages' },
}

/** La page que montre une route de la section. */
export const pageDe = (route) => Object.keys(PAGES).find((p) => PAGES[p].name === route.name) || 'file'
