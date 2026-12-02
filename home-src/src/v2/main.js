import { createApp } from 'vue'
import App from './App.vue'
import router from './router.js'
import { finPremiereVue } from '@/composables/useApparition.js'
import '@/style.css'

const app = createApp(App)
app.use(router)
// La première page est montée d'un bloc une fois sa route résolue : ce qu'elle
// affiche en haut remplace le HTML prérendu sans s'effacer ni réapparaître.
router.isReady().then(() => {
  app.mount('#app')
  finPremiereVue()
})
