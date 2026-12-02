import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import '@console/style.css'
import App from './App.vue'
import Contributions from './ecrans/Contributions.vue'
import FicheProjet from './ecrans/FicheProjet.vue'
import Travaux from './ecrans/Travaux.vue'
import Signalement from './ecrans/Signalement.vue'
import Utilisateurs from './ecrans/Utilisateurs.vue'
import Ailleurs from './ecrans/Ailleurs.vue'

/* La maquette de la console refaite avec la bibliothèque du site vitrine :
 * quelques écrans, des données fictives, aucune connexion à la base.
 * Servie par admin/apercu/index.html. */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/contributions' },
    { path: '/contributions', component: Contributions },
    { path: '/contributions/nouveau', component: FicheProjet },
    { path: '/travaux', component: Travaux },
    { path: '/signalement', component: Signalement },
    { path: '/utilisateurs', component: Utilisateurs },
    { path: '/:section(diagnostic|categories|structure)', component: Ailleurs },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

createApp(App).use(router).mount('#app')
