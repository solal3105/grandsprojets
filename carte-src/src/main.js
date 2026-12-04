import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import './style.css'

createApp(App).use(router).mount('#app')

// Le contenu d'une fiche pré-rendu par fiche-ssr a servi les robots et les
// navigateurs sans JavaScript : l'application le remplace
document.getElementById('fv2-ssr-content')?.remove()
