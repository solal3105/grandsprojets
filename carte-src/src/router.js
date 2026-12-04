/* Les adresses de la carte et des fiches : /ville/{ville}/{carte|travaux|participer}
 * et /fiche/{ville}/{catégorie}/{projet}. Ce qu'on regarde dans un module (un
 * projet, un chantier, un signalement) est dans la requête : l'adresse se
 * partage, et le retour de l'appareil le referme. */
import { createRouter, createWebHistory } from 'vue-router'
import { MODULES_CARTE } from '@titres'
import { pageVue } from '@/lib/mesure.js'

const PageCarte = () => import('./pages/PageCarte.vue')
const PageFiche = () => import('./pages/PageFiche.vue')

export const router = createRouter({
  history: createWebHistory('/'),
  routes: [
    // En production, ces deux adresses ne mènent pas ici (_redirects) : elles servent au développement
    { path: '/', redirect: '/ville/metropole-lyon/carte' },
    { path: '/ville/:ville', redirect: (to) => `/ville/${to.params.ville}/carte` },
    { path: `/ville/:ville/:module(${MODULES_CARTE.join('|')})`, name: 'carte', component: PageCarte },
    { path: '/fiche/:ville/:categorie/:projet', name: 'fiche', component: PageFiche },
    // La coquille /fiche/ sans projet (fiche-ssr a déjà redirigé les anciennes adresses)
    { path: '/fiche/:reste(.*)*', name: 'fiche-introuvable', component: PageFiche },
    { path: '/:reste(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from, position) => (to.name === 'carte' ? false : position || { top: 0 }),
})

// Une page vue par écran : changer de ville, de module ou de fiche en est une,
// ouvrir un projet dans la carte n'en est pas une (son événement le dit)
router.afterEach((to, from, echec) => {
  if (echec) return
  if (from.matched.length && to.path === from.path) return
  pageVue(to.name === 'carte' ? 'carte' : 'fiche', to.params.ville || null)
})
