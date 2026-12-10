/* L'écran du stand se garde sur l'appareil qui l'ouvre : le travailleur du
 * salon (modules/salon-sw.js) télécharge ses films et les écrans qu'il ouvre,
 * pour tenir sur le Wi-Fi faible d'un salon. Seule la page /video l'installe.
 * Les essais automatiques ne l'installent pas (il passerait devant leurs
 * réponses simulées), sauf celui qui le demande (`op-salon-sw-essai`). */
import { onMounted } from 'vue'

const TRAVAILLEUR = '/modules/salon-sw.js'

// Une adresse de ce site, en chemin : le travailleur ne garde rien d'un autre site
function chemin(adresse) {
  try {
    const u = new URL(adresse, window.location.origin)
    return u.origin === window.location.origin ? `${u.pathname}${u.search}` : null
  } catch {
    return null
  }
}

export function useGardeHorsLigne({ films = [], pages = [] }) {
  onMounted(async () => {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return
    let essai = false
    try {
      essai = localStorage.getItem('op-salon-sw-essai') === '1'
    } catch { /* stockage indisponible */ }
    if (navigator.webdriver && !essai) return
    try {
      await navigator.serviceWorker.register(TRAVAILLEUR, { scope: '/' })
      const pret = await navigator.serviceWorker.ready
      pret.active?.postMessage({
        type: 'salon:garder',
        films: [...new Set(films.filter(Boolean))],
        pages: [...new Set(pages.map(chemin).filter(Boolean))],
        // Ce que la page a déjà chargé avant que le travailleur ne la tienne (ses morceaux chargés à la demande)
        fichiers: [...new Set(performance.getEntriesByType('resource').map((r) => chemin(r.name)).filter(Boolean))],
      })
    } catch { /* sans travailleur, le stand marche comme avant, par le réseau */ }
  })
}
