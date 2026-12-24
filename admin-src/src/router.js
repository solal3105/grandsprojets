import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'
import * as api from './lib/api.js'
import { nommerOnglet, pageNouvelle } from './cadre/page-ouverte.js'
import { pageDe } from './cadre/sections.js'
import { departPermis } from './lib/garde.js'
import { toast } from './lib/messages.js'
import { espaceOuvrable, store } from './lib/store.js'

/* Les adresses de l'administration, sous /admin/. Chaque section est une page
 * du menu (meta.section) ; ses sous-pages sont des routes nommées que l'écran
 * de la section lit (route.name, route.params) : il reste monté quand on
 * passe de l'une à l'autre, avec sa carte et ce qu'il a déjà lu. Une adresse
 * inconnue mène à la page de sa section, ou à la Carte. Diagnostic terrain
 * prend toute la largeur de la page (meta.plein). La page d'un objet d'un
 * espace (meta.objet) s'ouvre dans l'espace de cet objet (plus bas). */
const UUID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'

// Les objets d'un espace qu'ouvre une adresse : leur nom dans un message, et la lecture de leur espace
const PROJET = { nom: 'projet', lire: (id) => api.getContribution(Number(id), 'ville') }
const CHANTIER = { nom: 'chantier', lire: (id) => api.getTravauxItem(id.toLowerCase(), 'ville') }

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
      { path: ':id(\\d+)/', name: 'carte-projet', meta: { objet: PROJET } },
      { path: 'modifier/:id(\\d+)/', name: 'carte-modifier', meta: { objet: PROJET } },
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
      { path: `:id(${UUID})/`, name: 'travaux-chantier', meta: { objet: CHANTIER } },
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

// L'administration est une application d'une page : sans ces appels, PostHog
// ne verrait que la page d'entrée, et ni l'onglet ni le lecteur d'écran ne
// sauraient que la page a changé (cadre/page-ouverte.js). L'onglet prend le
// nom de la section ; l'en-tête de la page le précise en paraissant. Un simple
// remplacement d'adresse (onglet de la section, adresse ramenée à sa page)
// n'est pas une page vue ; un retour arrière l'est, même vers une adresse qui
// avait été remplacée.
router.afterEach((to, from, echec) => {
  const remplacement = !retour && from !== START_LOCATION && window.history.state?.replaced
  retour = false
  if (echec) return
  if (to.meta.section !== from.meta.section) nommerOnglet(pageDe(to.meta.section)?.libelle)
  if (remplacement) return
  window.OPAnalytics?.pageview({ section: to.meta.section })
  if (from !== START_LOCATION && to.path !== from.path) pageNouvelle()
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

// L'espace qu'un lien demande (`?espace=`) a été lu à l'ouverture de la
// session (lib/store.js) : l'adresse le quitte, pour qu'un rechargement ou un
// lien copié ne le choisisse pas de nouveau
router.beforeEach((to) => {
  if (!('espace' in to.query)) return
  const query = { ...to.query }
  delete query.espace
  return { path: to.path, query, hash: to.hash, replace: true }
})

/* L'espace d'une page. Un projet ou un chantier appartient à son espace : son
 * adresse ouvre sa page dans cet espace, quel que soit celui de l'onglet (lien
 * ouvert dans un autre onglet, page rechargée, retour arrière), si le compte
 * peut l'ouvrir ; sinon on revient à la liste de la section. Changer d'espace
 * depuis la page d'un objet ramène à la première page de sa section. L'espace
 * change avec l'adresse, quand la navigation aboutit : la page ne s'ouvre
 * jamais sur l'autre espace, et une navigation que la garde d'un formulaire
 * retient (lib/garde.js) laisse l'espace tel quel. */
const espacesVises = new WeakMap()
let espaceDemande = null

// Le changement d'espace demandé par le menu accompagne la navigation qu'il lance
router.beforeEach((to) => {
  if (espaceDemande) espacesVises.set(to, espaceDemande)
  espaceDemande = null
})

// L'espace de l'objet se lit après les gardes des formulaires : un formulaire
// qui change lui-même d'adresse en enregistrant a déjà répondu à la sienne
router.beforeResolve(async (to) => {
  const objet = to.meta.objet
  if (!objet || espacesVises.has(to)) return
  const ville = (await objet.lire(to.params.id).catch(() => null))?.ville
  // Introuvable ou illisible, la page le dit ; dans l'espace de l'onglet, elle s'ouvre telle quelle
  if (!ville || ville === store.city) return
  // Si la base ne peut pas dire que cet espace existe encore, la page s'ouvre quand même dans l'espace de l'objet
  if (await espaceOuvrable(ville).catch(() => true)) { espacesVises.set(to, ville); return }
  // Un super administrateur ouvre tous les espaces : celui-ci a été supprimé
  toast(store.isGlobalAdmin
    ? `Ce ${objet.nom} appartient à un espace qui n'existe plus : il ne peut pas s'ouvrir.`
    : `Ce ${objet.nom} appartient à un autre espace, que votre compte ne peut pas ouvrir. Pour y accéder, demandez à un administrateur de cet espace de vous inviter.`, 'error')
  return { path: `/${to.meta.section}/` }
})

router.afterEach((to, from, echec) => {
  const ville = espacesVises.get(to)
  if (ville && !echec) store.setCity(ville)
})

/**
 * Change l'espace de l'onglet, depuis le menu. Un formulaire qui a des
 * changements demande d'abord confirmation ; la page d'un objet revient à la
 * première page de sa section.
 */
export async function changerEspace(code) {
  const ouverte = router.currentRoute.value
  if (!ouverte.params.id) {
    if (await departPermis()) store.setCity(code)
    return
  }
  espaceDemande = code
  try {
    await router.replace({ path: `/${ouverte.meta.section}/` })
  } finally {
    espaceDemande = null
  }
}
