import { createApp } from 'vue'
// Les icônes saisies par les collectivités (catégories, signalements, chantiers) sont des classes Font Awesome
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'
import App from '@/App.vue'
import { router } from '@/router.js'
import { ecouterPhaos, integreeAUnSite } from '@/lib/phaos.js'
import '@/style.css'

// Dans le cadre de Phaos, la session arrive par son jeton
ecouterPhaos()
// Intégrée au site d'une commune, la page laisse passer à la sienne le défilement arrivé au bout (style.css)
if (integreeAUnSite()) document.documentElement.dataset.cadre = 'site'
createApp(App).use(router).mount('#app')

// Le contenu d'une fiche pré-rendu par fiche-ssr a servi les robots et les
// navigateurs sans JavaScript : l'application le remplace
document.getElementById('fv2-ssr-content')?.remove()
