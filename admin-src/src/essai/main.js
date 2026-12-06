import { createApp } from 'vue'
import '../style.css'
import AppEssai from './AppEssai.vue'
import { router } from './router.js'

/* L'essai public de Diagnostic terrain : une page sans compte, bâtie avec
 * l'administration (admin-src/essai.html) pour en reprendre les écrans de
 * l'assistant tels quels. */
createApp(AppEssai).use(router).mount('#app')
router.isReady().then(() => document.getElementById('essai-attente')?.remove())
