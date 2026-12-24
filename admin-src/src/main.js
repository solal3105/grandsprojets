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
 * chargement dit pourquoi, et offre de réessayer ou de se déconnecter : la
 * connexion, qui retrouverait la session, ramènerait ici. */
const splash = document.getElementById('adm-splash')

async function demarrer() {
  if (!await ouvrirSession()) return

  // Un super administrateur n'a pas d'espace à lui : il arrive sur le premier
  if (!store.city) {
    const [premier] = await api.getAvailableCities().catch(() => [])
    if (premier) store.setCity(premier.value)
  }
  // Un compte que plus aucun espace ne compte (retiré de son dernier espace) n'a rien à ouvrir
  if (!store.city && !store.isGlobalAdmin) {
    throw Object.assign(new Error('Votre compte n\'a accès à aucun espace pour le moment. Pour y travailler, demandez à l\'administrateur de votre structure de vous inviter de nouveau.'), { sansReessai: true })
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
  detail.style.maxWidth = '32rem'
  detail.style.textAlign = 'center'
  const issues = document.createElement('span')
  issues.style.display = 'flex'
  issues.style.gap = '24px'
  const lien = (adresse, texte) => Object.assign(document.createElement('a'), { href: adresse, textContent: texte })
  issues.replaceChildren(...(erreur.sansReessai ? [] : [lien(window.location.href, 'Réessayer')]), lien('/logout/', 'Se déconnecter'))
  splash.replaceChildren(titre, detail, issues)
})
