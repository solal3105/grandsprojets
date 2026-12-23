import { createApp } from 'vue'
import PageStand from '@/pages/PageStand.vue'
import { KIOSQUE } from '@/lib/cartes/stand.js'
import { garder, lire } from '@admin/stockage.js'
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
  // Stockage refusé : chaque écran garde son défaut
  if (!lire('demo-theme')) garder('demo-theme', 'dark')
  createApp(PageStand).mount('#app')
}
