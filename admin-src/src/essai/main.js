import { createApp } from 'vue'
import '../style.css'
import AppEssai from './AppEssai.vue'
import { router } from './router.js'
import { cleStand, visiteur } from './visiteur.js'

/* L'essai public de Diagnostic terrain : une page sans compte, bâtie avec
 * l'administration (admin-src/essai.html) pour en reprendre les écrans de
 * l'assistant tels quels. */
// La tablette d'un stand (l'écran du salon /video ouvre ?stand=1) : lu avant que le routeur ne change l'adresse
// et sa clé (`k`, que l'écran du salon reçoit dans /video?k=), seule à valoir au relais le crédit du stand
const recue = new URLSearchParams(window.location.search)
visiteur.stand = recue.get('stand') === '1'
cleStand.valeur = visiteur.stand ? (recue.get('k') || '').slice(0, 80) : ''
createApp(AppEssai).use(router).mount('#app')
router.isReady().then(() => {
  document.getElementById('essai-attente')?.remove()
  // La clé quitte l'adresse : ni la mesure d'audience ni un lien copié ne l'emportent
  const { k, ...query } = router.currentRoute.value.query
  if (k !== undefined) router.replace({ query })
})
