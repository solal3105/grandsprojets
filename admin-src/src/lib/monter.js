import { createApp, h } from 'vue'
import feuille from '../style.css?inline'

const POLICES = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap'

// Les titres de la refonte sont en Space Grotesk ; une police se déclare dans
// le document, l'ombre en hérite.
function chargerPolices() {
  if (document.querySelector('link[data-op-vue-polices]')) return
  const lien = document.createElement('link')
  lien.rel = 'stylesheet'
  lien.href = POLICES
  lien.dataset.opVuePolices = ''
  document.head.appendChild(lien)
}

/**
 * Monte un écran Vue dans un conteneur de la console actuelle.
 * L'écran vit dans une ombre : ni la feuille de la console ne le touche, ni la
 * sienne ne déborde. Le thème clair ou sombre de la console est recopié sur
 * sa racine. Rend une fonction qui démonte l'écran.
 */
export function monterEcran(Ecran, conteneur, contexte) {
  chargerPolices()
  const hote = document.createElement('div')
  hote.className = 'op-vue-hote'
  conteneur.appendChild(hote)
  const ombre = hote.attachShadow({ mode: 'open' })

  const style = document.createElement('style')
  style.textContent = feuille
  ombre.appendChild(style)

  const racine = document.createElement('div')
  racine.className = 'op-racine'
  ombre.appendChild(racine)

  const recopierTheme = () => {
    racine.dataset.theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  }
  recopierTheme()
  const observateur = new MutationObserver(recopierTheme)
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  const app = createApp({ render: () => h(Ecran, { contexte }) })
  app.mount(racine)

  return () => {
    observateur.disconnect()
    app.unmount()
    hote.remove()
  }
}
