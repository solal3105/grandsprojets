import { createApp, h } from 'vue'
import { ConfigProvider } from 'reka-ui'
import '../style.css'
import { recopierReglesGlobales } from './regles-globales.js'
import { refleterStore } from './store.js'

// La feuille construite (Tailwind et styles des composants), posée à côté du
// module par le build : admin/vue/style.css.
const FEUILLE = new URL('./style.css', import.meta.url.replace(/[^/]*$/, '')).href

// Les feuilles des bibliothèques que la page de l'administration charge déjà
// (éditeur d'article Toast UI, icônes Font Awesome des catégories) : une
// ombre ne les reçoit pas, on y recopie les mêmes liens. Celle de MapLibre
// est dans la feuille construite (style.css).
const BIBLIOTHEQUES = /toastui-editor|font-awesome/

/**
 * Monte un écran Vue dans un conteneur de l'administration actuelle.
 * L'écran vit dans une ombre : ni la feuille de l'administration ne le touche,
 * ni la sienne ne déborde. Le thème clair ou sombre est recopié sur sa racine.
 * Le contexte (compte, appels, messages, dialogue, routeur) est donné à tous
 * les composants de l'écran par `inject('contexte')`, avec le store vu par Vue
 * (lib/store.js) : ce qui s'y lit suit l'espace et le compte. Rend une
 * fonction qui démonte l'écran.
 */
export function monterEcran(Ecran, conteneur, contexteRecu) {
  const { reflet, arreter } = refleterStore(contexteRecu.store)
  const contexte = { ...contexteRecu, store: reflet }

  const hote = document.createElement('div')
  hote.className = 'op-vue-hote'
  conteneur.appendChild(hote)
  const ombre = hote.attachShadow({ mode: 'open' })

  for (const l of document.head.querySelectorAll('link[rel="stylesheet"]')) {
    if (BIBLIOTHEQUES.test(l.href)) ombre.appendChild(l.cloneNode())
  }
  const lien = document.createElement('link')
  lien.rel = 'stylesheet'
  lien.href = FEUILLE
  ombre.appendChild(lien)

  // La racine porte les jetons du thème. Elle tient l'écran et, à côté, le
  // portail où s'ouvrent ses menus, listes et panneaux : rendus hors de
  // l'écran, ils restent dans l'ombre et gardent ses styles.
  const racine = document.createElement('div')
  racine.className = 'op-racine'
  const scene = document.createElement('div')
  const portail = document.createElement('div')
  racine.append(scene, portail)
  ombre.appendChild(racine)

  // Le thème sombre de la charte suit la classe `dark` (charte/charte.css)
  const recopierTheme = () => {
    racine.classList.toggle('dark', document.documentElement.getAttribute('data-theme') === 'dark')
  }
  recopierTheme()
  const observateur = new MutationObserver(recopierTheme)
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  const app = createApp({
    render: () => h(ConfigProvider, { teleportTo: portail, locale: 'fr' }, () => h(Ecran, { contexte })),
  })
  app.provide('contexte', contexte)
  // L'écran n'apparaît qu'une fois sa feuille chargée : pas d'éclair sans style
  let monte = false
  const monter = () => { if (!monte) { monte = true; app.mount(scene) } }
  lien.addEventListener('load', () => { recopierReglesGlobales(lien.sheet); monter() }, { once: true })
  lien.addEventListener('error', monter, { once: true })

  return () => {
    arreter()
    observateur.disconnect()
    if (monte) app.unmount()
    hote.remove()
  }
}
