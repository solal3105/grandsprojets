import { createApp, h } from 'vue'
import '../style.css'

// La feuille construite (Tailwind et styles des composants), posée à côté du
// module par le build : admin/vue/style.css.
const FEUILLE = new URL('./style.css', import.meta.url.replace(/[^/]*$/, '')).href

/**
 * Monte un écran Vue dans un conteneur de la console actuelle.
 * L'écran vit dans une ombre : ni la feuille de la console ne le touche, ni la
 * sienne ne déborde. Le thème clair ou sombre de la console est recopié sur
 * sa racine. Rend une fonction qui démonte l'écran.
 */
export function monterEcran(Ecran, conteneur, contexte) {
  const hote = document.createElement('div')
  hote.className = 'op-vue-hote'
  conteneur.appendChild(hote)
  const ombre = hote.attachShadow({ mode: 'open' })

  const lien = document.createElement('link')
  lien.rel = 'stylesheet'
  lien.href = FEUILLE
  ombre.appendChild(lien)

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
  // L'écran n'apparaît qu'une fois sa feuille chargée : pas d'éclair sans style
  let monte = false
  const monter = () => { if (!monte) { monte = true; app.mount(racine) } }
  lien.addEventListener('load', monter, { once: true })
  lien.addEventListener('error', monter, { once: true })

  return () => {
    observateur.disconnect()
    if (monte) app.unmount()
    hote.remove()
  }
}
