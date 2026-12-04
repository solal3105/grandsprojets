import { createApp } from 'vue'
import PageCartes from '@/pages/PageCartes.vue'
import PageStand from '@/pages/PageStand.vue'
import { KIOSQUE } from '@/lib/cartes/stand.js'
import '@/style.css'

/* /cartes/ : la page du site ; /cartes/?kiosk=1 : l'écran du stand. Le stand
 * partage son thème avec l'écran de génération qu'il ouvre (la clé
 * `demo-theme`, posée par theme-init.js) : son premier réglage, le sombre,
 * est retenu pour que les deux écrans le montrent. */
if (KIOSQUE) {
  try {
    if (!localStorage.getItem('demo-theme')) localStorage.setItem('demo-theme', 'dark')
  } catch { /* stockage indisponible : chaque écran garde son défaut */ }
}

createApp(KIOSQUE ? PageStand : PageCartes).mount('#app')

// Le contenu pré-rendu par l'edge function cartes a servi les robots et les
// navigateurs sans JavaScript : l'application le remplace
document.getElementById('cartes-ssr')?.remove()
