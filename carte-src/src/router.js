/* Les adresses de la carte actuelle, à l'identique, sous /apercu/ :
 * /ville/{ville}/{carte|travaux|participer} et /fiche/{ville}/{catégorie}/{projet}.
 * Ce qu'on regarde dans un module (un projet, un chantier, un signalement)
 * est dans la requête : l'adresse se partage, le retour de l'appareil le referme. */
import { createRouter, createWebHistory } from 'vue-router'

const PageCarte = () => import('./pages/PageCarte.vue')
const PageFiche = () => import('./pages/PageFiche.vue')

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/ville/metropole-lyon/carte' },
    { path: '/ville/:ville', redirect: (to) => `/ville/${to.params.ville}/carte` },
    { path: '/ville/:ville/:module(carte|travaux|participer)', name: 'carte', component: PageCarte },
    { path: '/fiche/:ville/:categorie/:projet', name: 'fiche', component: PageFiche },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from, position) => (to.name === 'fiche' ? position || { top: 0 } : false),
})
