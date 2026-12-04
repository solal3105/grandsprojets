/* Le thème de la page, clair ou sombre (administration, carte, fiches et pages
 * de compte) : celui que le visiteur a choisi sur
 * n'importe quelle page du site (la clé `theme`, lue avant le premier rendu
 * par modules/theme-init.js), sinon celui de son système, qu'il suit. Un
 * écran tenu par un stand (démo, cartes des communes) garde son propre
 * réglage sous une autre clé, posée par theme-init.js (`data-cle-theme`), et
 * un thème par défaut au lieu de celui du système (`data-theme-defaut`). */
import { ref, watch } from 'vue'

const racine = document.documentElement
const CLE = racine.dataset.cleTheme || 'theme'
const DEFAUT = racine.dataset.themeDefaut
const systeme = window.matchMedia?.('(prefers-color-scheme: dark)')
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
  if (!choixEnregistre() && !DEFAUT) theme.value = e.matches ? 'dark' : 'light'
})

// Une bascule faite dans un autre onglet ou dans un cadre de la page (le stand
// ouvre l'écran de génération par-dessus les cartes) se voit ici aussi
window.addEventListener('storage', (e) => {
  if (e.key === CLE && (e.newValue === 'dark' || e.newValue === 'light')) theme.value = e.newValue
})

export function useTheme() {
  const basculer = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(CLE, theme.value) } catch { /* le choix vaut pour la visite */ }
  }
  return { theme, basculer }
}
