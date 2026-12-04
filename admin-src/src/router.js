import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'

/* Les adresses de l'administration, sous /admin/. Chaque section est une page
 * du menu (meta.section) ; ses sous-pages sont des routes nommées que l'écran
 * de la section lit (route.name, route.params) : il reste monté quand on
 * passe de l'une à l'autre, avec sa carte et ce qu'il a déjà lu. Une adresse
 * inconnue mène à la page de sa section, ou à la Carte. Diagnostic terrain
 * prend toute la largeur de la page (meta.plein). */
const UUID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'

/** Une adresse inconnue dans une section ramène à sa première page, en gardant la requête. */
const versLaPremiere = (name) => ({ path: ':reste(.*)*', redirect: (to) => ({ name, query: to.query }) })

const routes = [
  { path: '/', redirect: { name: 'carte-liste' } },
  {
    path: '/contributions/',
    component: () => import('./ecrans/contributions/ContributionsEcran.vue'),
    meta: { section: 'contributions' },
    children: [
      { path: '', name: 'carte-liste' },
      { path: 'categories/', name: 'carte-categories' },
      { path: 'nouveau/', name: 'carte-nouveau' },
      { path: ':id(\\d+)/', name: 'carte-projet' },
      { path: 'modifier/:id(\\d+)/', name: 'carte-modifier' },
      versLaPremiere('carte-liste'),
    ],
  },
  {
    path: '/participer/',
    component: () => import('./ecrans/signalement/SignalementEcran.vue'),
    meta: { section: 'participer' },
    children: [
      { path: '', name: 'signalement-file' },
      { path: 'categories/', name: 'signalement-categories' },
      { path: 'statuts/', name: 'signalement-statuts' },
      { path: 'config/', name: 'signalement-reglages' },
      versLaPremiere('signalement-file'),
    ],
  },
  {
    path: '/travaux/',
    component: () => import('./ecrans/travaux/TravauxEcran.vue'),
    meta: { section: 'travaux' },
    children: [
      { path: '', name: 'travaux-liste' },
      { path: 'config/', name: 'travaux-reglages' },
      { path: 'nouveau/', name: 'travaux-nouveau' },
      { path: `:id(${UUID})/`, name: 'travaux-chantier' },
      versLaPremiere('travaux-liste'),
    ],
  },
  {
    path: '/diagnostic/',
    component: () => import('./ecrans/diagnostic/EcranDiagnostic.vue'),
    meta: { section: 'diagnostic', plein: true },
    children: [
      { path: '', name: 'diagnostic-question' },
      { path: `conversations/:id(${UUID})/`, name: 'diagnostic-conversation' },
      { path: 'donnees/', name: 'diagnostic-donnees' },
      { path: `dossiers/:id(${UUID})/`, name: 'diagnostic-dossier' },
      // L'adresse d'un dossier dans l'ancien outil, imprimée dans ses PDF
      { path: `:id(${UUID})/`, redirect: (to) => ({ name: 'diagnostic-dossier', params: to.params }) },
      versLaPremiere('diagnostic-question'),
    ],
  },
  {
    path: '/villes/',
    component: () => import('./ecrans/villes/VillesEcran.vue'),
    meta: { section: 'villes' },
    children: [
      { path: '', name: 'villes-liste' },
      { path: 'nouvelle/', name: 'villes-nouvelle' },
      versLaPremiere('villes-liste'),
    ],
  },
  ...[
    ['utilisateurs', () => import('./ecrans/utilisateurs/UtilisateursEcran.vue')],
    ['structure', () => import('./ecrans/structure/StructureEcran.vue')],
    ['modules', () => import('./ecrans/modules/ModulesEcran.vue')],
    ['referencement', () => import('./ecrans/referencement/ReferencementEcran.vue')],
  ].map(([section, component]) => ({
    path: `/${section}/`,
    component,
    meta: { section },
    children: [{ path: '', name: section }, versLaPremiere(section)],
  })),
  { path: '/:reste(.*)*', redirect: { name: 'carte-liste' } },
]

// Un retour arrière (ou avant) du navigateur, noté avant que le routeur ne le
// suive : son écouteur, posé par createWebHistory, va jusqu'au bout de la
// navigation avant que les écouteurs suivants ne passent.
let retour = false
window.addEventListener('popstate', () => { retour = true })

export const router = createRouter({
  history: createWebHistory('/admin/'),
  routes,
  // Une nouvelle page s'ouvre en haut ; le retour du navigateur rend la position laissée
  scrollBehavior: (to, from, position) => position || (to.meta.section === from.meta.section && to.name === from.name ? false : { top: 0 }),
})

// L'administration est une application d'une page : sans cet appel, PostHog
// ne verrait que la page d'entrée. Un simple remplacement d'adresse (onglet,
// adresse ramenée à sa page) n'est pas une page vue ; un retour arrière l'est,
// même vers une adresse qui avait été remplacée.
router.afterEach((to, from, echec) => {
  const remplacement = !retour && from !== START_LOCATION && window.history.state?.replaced
  retour = false
  if (echec || remplacement) return
  window.OPAnalytics?.pageview({ section: to.meta.section })
})

// Après une mise en ligne, un onglet resté ouvert demande des morceaux de
// l'ancienne version, que le site ne sert plus : la page qu'on ouvrait ne
// viendrait jamais. On recharge alors l'adresse demandée, une seule fois par
// minute pour ne jamais boucler si le morceau manque vraiment.
// Seuls les écrans sont chargés à la demande, tous par le routeur.
const MORCEAU_PERDU = /dynamically imported module|Importing a module script failed|Unable to preload/i
function recharger(adresse) {
  const derniere = Number(sessionStorage.getItem('adm-rechargement') || 0)
  if (Date.now() - derniere < 60_000) return
  sessionStorage.setItem('adm-rechargement', String(Date.now()))
  window.location.assign(adresse)
}
router.onError((erreur, vers) => {
  if (MORCEAU_PERDU.test(erreur?.message || '')) recharger(router.resolve(vers).href)
})
