import { createApp } from 'vue'
import '../style.css'
import AppEssai from './AppEssai.vue'
import { router } from './router.js'
import { visiteur } from './visiteur.js'

/* L'essai public de Diagnostic terrain : une page sans compte, bâtie avec
 * l'administration (admin-src/essai.html) pour en reprendre les écrans de
 * l'assistant tels quels. */
// La tablette d'un stand (l'écran du salon /video ouvre ?stand=1) : lu avant que le routeur ne change l'adresse
visiteur.stand = new URLSearchParams(window.location.search).get('stand') === '1'
createApp(AppEssai).use(router).mount('#app')
router.isReady().then(() => document.getElementById('essai-attente')?.remove())
