import { createApp } from 'vue'
// Les icônes saisies par les collectivités (catégories, boutons de la carte) sont des classes Font Awesome
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'
import './style.css'
import App from './App.vue'
import { router } from './router.js'
import * as api from './lib/api.js'
import { ouvrirSession, store } from './lib/store.js'

/* L'administration : la session d'abord (sans compte, la connexion), l'espace
 * de départ, puis l'application. Si elle ne s'ouvre pas, l'écran de
 * chargement dit pourquoi. */
const splash = document.getElementById('adm-splash')

async function demarrer() {
  if (!await ouvrirSession()) return

  // Un super administrateur n'a pas d'espace à lui : il arrive sur le premier
  if (!store.city) {
    const [premier] = await api.getAvailableCities().catch(() => [])
    if (premier) store.setCity(premier.value)
  }

  // Côté administration, savoir quelle collectivité utilise quelle page est le seul angle qui a du sens
  window.OPAnalytics?.identify(store.user?.id, { email: store.user?.email || null, role: store.role || null, city: store.city || null })

  createApp(App).use(router).mount('#app')
  await router.isReady()
  splash.remove()
}

demarrer().catch((erreur) => {
  console.error('[administration] démarrage', erreur)
  // Le message est posé comme texte : il peut venir du serveur
  const titre = document.createElement('strong')
  titre.textContent = 'L\'administration ne s\'est pas ouverte.'
  const detail = document.createElement('span')
  detail.textContent = erreur.message
  const lien = document.createElement('a')
  lien.href = '/admin/'
  lien.textContent = 'Réessayer'
  splash.replaceChildren(titre, detail, lien)
})
