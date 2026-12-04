/* Le thème de la page, clair ou sombre : celui que le visiteur a choisi sur
 * n'importe quelle page du site (la clé `theme`, lue avant le premier rendu
 * par modules/theme-init.js), sinon celui de son système, qu'il suit. */
import { ref, watch } from 'vue'

const CLE = 'theme'
const systeme = window.matchMedia?.('(prefers-color-scheme: dark)')
const racine = document.documentElement
const theme = ref(racine.dataset.theme === 'dark' ? 'dark' : 'light')

const choixEnregistre = () => {
  try { return localStorage.getItem(CLE) } catch { return null }
}

// `data-theme` pour les pages servies telles quelles, la classe `dark` pour la
// charte ; la barre du navigateur sur téléphone prend le fond de la page
function poser(t) {
  racine.dataset.theme = t
  racine.classList.toggle('dark', t === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0a0a0a' : '#ffffff')
}
poser(theme.value)
watch(theme, poser)

systeme?.addEventListener('change', (e) => {
  if (!choixEnregistre()) theme.value = e.matches ? 'dark' : 'light'
})

export function useTheme() {
  const basculer = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(CLE, theme.value) } catch { /* le choix vaut pour la visite */ }
  }
  return { theme, basculer }
}
