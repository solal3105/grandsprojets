import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'

/* L'essai public de Diagnostic terrain, servi sous /diagnostic/essai/ par
 * _redirects : le choix de la commune, puis les questions sur le territoire
 * qui la couvre, une conversation par adresse, comme dans l'administration. */
export const router = createRouter({
  history: createWebHistory('/diagnostic/essai/'),
  routes: [
    { path: '/', name: 'choix', component: () => import('./PageChoix.vue') },
    {
      path: '/:territoire([a-z0-9-]+)/',
      component: () => import('./PageEssai.vue'),
      children: [
        { path: '', name: 'essai' },
        { path: ':conversation([0-9a-f-]{36})/', name: 'essai-conversation' },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'choix' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Les pages vues : à chaque adresse, sauf quand une conversation reçoit la sienne (remplacement)
router.afterEach((to, from, echec) => {
  if (echec || (from !== START_LOCATION && window.history.state?.replaced)) return
  window.OPAnalytics?.pageview({ section: to.name === 'choix' ? 'trial_choice' : 'trial_questions' })
})
