import { createApp } from 'vue'
import PageStand from '@/pages/PageStand.vue'
import { KIOSQUE } from '@/lib/cartes/stand.js'
import '@/style.css'

/* /cartes/?kiosk=1 : l'écran des communes du stand. Sans kiosk=1, l'edge
 * function cartes mène déjà à /ville/ ; ce repli ne sert qu'à un serveur sans
 * elle (Vite seul).
 *
 * Le stand partage son thème avec l'écran de génération qu'il ouvre (la clé
 * `demo-theme`, posée par theme-init.js) : son premier réglage, le sombre,
 * est retenu pour que les deux écrans le montrent. */
if (!KIOSQUE) {
  window.location.replace('/ville/')
} else {
  try {
    if (!localStorage.getItem('demo-theme')) localStorage.setItem('demo-theme', 'dark')
  } catch { /* stockage indisponible : chaque écran garde son défaut */ }
  createApp(PageStand).mount('#app')
}
