/* Le thème de la page : clair ou sombre, choisi par le visiteur, sinon celui
 * de son système (posé avant le premier rendu par index.html). */
import { ref, watch } from 'vue'

const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

watch(theme, (t) => {
  document.documentElement.dataset.theme = t
  try { localStorage.setItem('op-theme', t) } catch { /* le choix vaut pour la visite */ }
})

export function useTheme() {
  const basculer = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark' }
  return { theme, basculer }
}
