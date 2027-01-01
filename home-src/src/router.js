import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import ModuleView from './views/ModuleView.vue'
import { alternatives } from '@/data/alternatives.js'
import { moduleByKey } from './data/modules.js'
import { setMeta, setCanonical } from '@/lib/head.js'

const BASE = 'https://openprojets.com'
const DEFAULT_TITLE = 'La carte des projets de votre collectivité | Open Projets'
// Images de partage (scripts/og-images.mjs) : une par page de module, la
// générale ailleurs. Les deux copies (ici et home-seo.js) restent identiques.
const DEFAULT_OG_IMAGE = `${BASE}/img/og/open-projets.jpg`
const DEFAULT_OG_ALT = 'Open Projets : les cinq modules, de la carte des projets au diagnostic terrain'
const DEFAULT_DESC = 'Publiez les projets urbains et les chantiers de votre commune sur une carte à vos couleurs, sans développement. Vos habitants consultent sans compte.'

/* Titre (60 caractères au plus, un seul suffixe « | Open Projets ») et
 * description (160 au plus, une phrase entière) de chaque page.
 *
 * Ces textes sont définis DEUX fois : ici, pour le rendu client et le
 * prérendu, et dans netlify/edge-functions/home-seo.js, qui les sert aux
 * robots à la volée. Les deux doivent rester identiques (docs/seo.md, test
 * unauth.seo-snippets). */
const MODULE_PAGES = {
  carte: {
    title: 'Carte des projets urbains de votre commune | Open Projets',
    description: "Chaque projet d’aménagement a sa fiche publique, avec sa propre adresse, sur une carte à vos couleurs. Vos habitants la consultent sans compte ni application.",
  },
  travaux: {
    title: 'Les travaux du quotidien sur une carte | Open Projets',
    description: 'Chaque chantier affiche son emprise, ses dates et son avancement sur la carte de votre commune. Les riverains savent ce qui se passe sans appeler la mairie.',
  },
  chantiers: {
    title: 'Chantiers et arrêtés de voirie en ligne | Open Projets',
    description: "Les entreprises déposent leurs demandes en ligne, vos services instruisent dans un fil daté, et chaque chantier est suivi jusqu’à la réouverture de la rue.",
  },
  participer: {
    title: 'Le signalement des habitants sur une carte | Open Projets',
    description: 'Un habitant signale un problème en deux minutes, sans créer de compte. Vous décidez de ce qui devient public et vous suivez le traitement sur la carte.',
  },
  diagnostic: {
    title: "Le diagnostic de terrain assisté par l’IA | Open Projets",
    description: "Posez une question sur une rue ou un quartier : l’assistant cherche dans les données du territoire et répond avec la carte, chaque phrase citant sa source.",
  },
}

/* Les cinq pages de modules, en tête d'adresse : /carte, /travaux... La clé
 * du module est portée par la route (meta.moduleKey), la vue la lit là. */
const moduleRoutes = Object.entries(MODULE_PAGES).map(([key, seo]) => ({
  path: `/${key}`,
  name: `module-${key}`,
  component: ModuleView,
  meta: {
    moduleKey: key, title: seo.title, description: seo.description, canonical: `${BASE}/${key}`,
    ogImage: `${BASE}/img/og/${key}.jpg`, ogAlt: `${moduleByKey[key].name}, un module d’Open Projets`,
  },
}))

/* Pages « Alternative à … », générées depuis data/alternatives.js : elles
 * captent les recherches sur les outils que les communes utilisent déjà. */
const alternativeRoutes = Object.entries(alternatives).map(([key, alt]) => ({
  path: `/${alt.slug}`,
  name: `alternative-${key}`,
  component: () => import('@/views/AlternativeView.vue'),
  meta: {
    altKey: key,
    title: alt.seo.title,
    description: alt.seo.description,
    canonical: alt.seo.canonical,
  },
}))

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: DEFAULT_TITLE, description: DEFAULT_DESC, canonical: `${BASE}/` },
  },
  ...moduleRoutes,
  // Les anciennes adresses des pages de modules, jamais indexées mais peut-être
  // partagées à la main pendant la refonte.
  { path: '/modules', redirect: '/' },
  { path: '/modules/:key', redirect: (to) => `/${to.params.key}` },
  {
    path: '/tarification',
    name: 'tarification',
    component: () => import('./views/TarificationView.vue'),
    meta: {
      title: 'Estimez le prix pour votre collectivité | Open Projets',
      description: "Estimez le prix d’Open Projets en trois réglages : la taille de votre commune, les modules que vous activez et la durée d’engagement. Montants hors taxes.",
      canonical: `${BASE}/tarification`,
    },
  },
  {
    /* L'estimation budgétaire à envoyer à une collectivité : un document A4,
       imprimé en PDF par le navigateur. `document` : sans en-tête ni pied de
       page du site. Hors des moteurs : c'est un document personnel. */
    path: '/tarification/estimation',
    name: 'estimation',
    component: () => import('./views/EstimationView.vue'),
    meta: {
      title: 'Estimation budgétaire | Open Projets',
      description: 'L’estimation budgétaire d’Open Projets, à imprimer ou à enregistrer en PDF. Elle donne un ordre de prix et ne vaut pas devis.',
      document: true,
      robots: 'noindex, nofollow',
    },
  },
  {
    /* Le même estimateur pour un candidat à un appel d'offres : le montant du
       marché remplace le nombre d'habitants. Hors du menu, du plan du site et
       des moteurs : son adresse est donnée par nos partenaires. */
    path: '/tarification/appel-offres',
    name: 'tarification-appel-offres',
    component: () => import('./views/TarificationMarcheView.vue'),
    meta: {
      title: "Open Projets dans un appel d’offres | Open Projets",
      description: "Chiffrez Open Projets dans votre réponse à un appel d’offres : le prix suit le montant du marché, et il n’est dû que si vous le remportez.",
      robots: 'noindex, nofollow',
    },
  },
  // L'ancienne page des tarifs, retirée bien avant la refonte
  { path: '/tarifs', redirect: '/tarification' },
  {
    path: '/ressources',
    name: 'ressources',
    component: () => import('./views/RessourcesView.vue'),
    meta: {
      title: 'Communiquer sur les projets de sa commune | Open Projets',
      description: 'Guides pratiques pour les communes : plan de mandat, carte des travaux, information des riverains. Des méthodes concrètes issues du terrain, sans jargon.',
      canonical: `${BASE}/ressources`,
    },
  },
  {
    // Pas de metas ici : la vue partagée pose les siennes (titre, description
    // et canonical propres à chaque guide).
    path: '/ressources/:slug',
    name: 'ressource-article',
    component: () => import('./views/RessourceArticleView.vue'),
    meta: { ownHead: true },
  },
  {
    path: '/a-propos',
    name: 'a-propos',
    component: () => import('./views/AboutView.vue'),
    meta: {
      title: 'Un outil français au code public | Open Projets',
      description: 'Open Projets est édité à Villeurbanne par VAZY, Société à Mission. Code public, hébergement en Europe, données sous le contrôle de votre collectivité.',
      canonical: `${BASE}/a-propos`,
    },
  },
  {
    path: '/aide',
    name: 'aide',
    component: () => import('@/views/HelpView.vue'),
    meta: {
      title: "Centre d’aide : les guides d’utilisation | Open Projets",
      description: "Publier un projet, répondre à un signalement, annoncer un chantier ou interroger Diagnostic terrain : l’administration d’Open Projets, pas à pas.",
      canonical: `${BASE}/aide`,
    },
  },
  {
    // Les guides imprimables : une page par rôle, hors des moteurs
    path: '/aide/guide-:role',
    name: 'guide-print',
    component: () => import('@/views/HelpPrintView.vue'),
    meta: {
      title: 'Guide d’utilisation | Open Projets',
      description: 'Le guide d’utilisation d’Open Projets pour votre rôle, à imprimer ou à enregistrer en PDF.',
      document: true,
      robots: 'noindex, nofollow',
    },
  },
  {
    path: '/confidentialite',
    name: 'confidentialite',
    component: () => import('@/views/ConfidentialiteView.vue'),
    meta: {
      title: "Confidentialité et mesure d’audience | Open Projets",
      description: "Ce qu’Open Projets mesure sur ses espaces, ce qu’il ne mesure pas, et comment refuser cette mesure en un clic depuis votre navigateur.",
      canonical: `${BASE}/confidentialite`,
    },
  },
  {
    path: '/mentions-legales',
    name: 'mentions-legales',
    component: () => import('@/views/MentionsLegalesView.vue'),
    meta: {
      title: 'Mentions légales | Open Projets',
      description: 'Qui édite et qui héberge openprojets.com : la société VAZY, son siège, son immatriculation, le directeur de la publication et les serveurs du site.',
      canonical: `${BASE}/mentions-legales`,
    },
  },
  ...alternativeRoutes,
  {
    /* La page des clients Hélios : hors du menu, du plan du site et des
       moteurs. Son adresse est donnée par Hélios à ses clients. */
    path: '/helios',
    name: 'helios',
    component: () => import('./views/HeliosView.vue'),
    meta: {
      title: 'Open Projets pour les clients Hélios | Open Projets',
      description: "Client Hélios, retrouvez vos chantiers et vos projets d’aménagement sur une carte publique que vos habitants consultent sans compte ni application.",
      robots: 'noindex, nofollow',
    },
  },
  {
    /* L'écran de salon : le film du Diagnostic terrain en boucle, les cinq
       modules et ce qu'on fait sur le stand, chacun ouvert sur tout l'écran.
       Hors du menu, du plan du site et des moteurs ; pas d'en-tête ni de pied
       de page (meta.ecran). */
    path: '/video',
    name: 'video',
    component: () => import('./views/VideoView.vue'),
    meta: {
      title: "L’écran du stand | Open Projets",
      description: "L’écran du stand d’Open Projets : le film du Diagnostic terrain en boucle, les cinq modules, les films et ce qu’on fait sur le stand.",
      robots: 'noindex, nofollow',
      ecran: true,
    },
  },
  {
    /* La roue des lots du stand : on la lance au doigt, le lot gagné est celui
       de la case où elle s'arrête. Ouverte depuis l'écran de la vidéo, hors du
       menu, du plan du site et des moteurs ; pas d'en-tête ni de pied de page. */
    path: '/roue',
    name: 'roue',
    component: () => import('./views/RoueView.vue'),
    meta: {
      title: 'Tournez la roue et gagnez un lot | Open Projets',
      description: 'Sur le stand Open Projets, la roue des lots se lance au doigt et chaque case fait gagner le lot qu’elle porte.',
      robots: 'noindex, nofollow',
      ecran: true,
    },
  },
  {
    /* La fabrique de liens de l'équipe commerciale : on y colle une adresse,
       on dit où on va la partager, et on repart avec un lien marqué (utm_*)
       que PostHog reconnaît. Hors du menu, du plan du site et des moteurs. */
    path: '/lien',
    name: 'lien',
    component: () => import('./views/LienView.vue'),
    meta: { title: 'Fabriquez un lien à partager | Open Projets', robots: 'noindex, nofollow' },
  },
  // Les pages de l'ancien site absorbées par l'accueil, et les liens déjà partagés
  { path: '/fonctionnalites', redirect: '/' },
  { path: '/contact', redirect: { path: '/', hash: '#contact' } },
  {
    /* Une adresse inconnue : servie avec le code 404 par la dernière règle de
       _redirects (page prérendue /home/404.html), et affichée par le routeur
       pour un lien interne cassé. Hors des moteurs, sans adresse canonique. */
    path: '/:pathMatch(.*)*',
    name: 'introuvable',
    component: () => import('./views/IntrouvableView.vue'),
    meta: {
      title: 'Page introuvable | Open Projets',
      description: "Cette page n’existe pas. L’adresse est peut-être mal tapée, ou la page a changé de place.",
      robots: 'noindex, nofollow',
    },
  },
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Un defilement anime impose est un declencheur connu de gene vestibulaire
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Même page, seule l'adresse change (l'estimateur y écrit ses réglages à
    // chaque clic) : on ne bouge pas. Un retour arrière reprend sa position.
    if (savedPosition) return savedPosition
    if (from && to.path === from.path && !to.hash) return false
    if (to.hash) {
      // Laisser la route paresseuse se monter avant de viser l'ancre, et
      // compenser l'en-tête fixe.
      return new Promise((resolve) => {
        setTimeout(() => resolve({ el: to.hash, top: 88, behavior: doux ? 'smooth' : 'auto' }), 300)
      })
    }
    return { top: 0, behavior: doux ? 'smooth' : 'auto' }
  },
})

/* Les balises <head> de chaque page. Le prérendu les fige dans le HTML servi
 * aux robots ; en navigation, elles suivent la page affichée. Une page qui
 * pose ses propres metas (les guides Ressources) est laissée tranquille. */
router.afterEach((to, from) => {
  // Même page, adresse retouchée (réglages de l'estimateur, rubrique de l'aide) :
  // ce n'est pas une nouvelle page vue. Ce que le visiteur y fait est mesuré par
  // les événements propres à la page (pricing_settings_changed, help_section_opened).
  const memePage = from.matched.length > 0 && from.path === to.path
  if (!to.meta.ownHead) {
    const title = to.meta.title || DEFAULT_TITLE
    document.title = title
    setMeta('og:title', title, 'property')
    setMeta('twitter:title', title, 'name')
    const description = to.meta.description || DEFAULT_DESC
    setMeta('description', description)
    setMeta('og:description', description, 'property')
    setMeta('twitter:description', description)
    // Une page cachée porte quand même sa propre adresse canonique : sinon
    // elle garderait celle de l'accueil, figée dans le HTML de départ.
    const canonical = to.meta.canonical || `${BASE}${to.path}`
    setCanonical(canonical)
    setMeta('og:url', canonical, 'property')
    const ogImage = to.meta.ogImage || DEFAULT_OG_IMAGE
    setMeta('og:image', ogImage, 'property')
    setMeta('og:image:alt', to.meta.ogAlt || DEFAULT_OG_ALT, 'property')
    setMeta('twitter:image', ogImage, 'name')
    setMeta('robots', to.meta.robots || 'index, follow')
  }
  if (memePage) return
  // La balise PostHog est en mode manuel : sans cet appel, seule la première
  // page serait comptée.
  window.OPAnalytics?.pageview({ route: to.name || to.path })
})

export default router
