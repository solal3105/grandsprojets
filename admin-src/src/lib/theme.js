import { onBeforeUnmount, ref } from 'vue'

/** Le thème de l'administration (clair ou sombre), suivi tant que le composant vit. */
export function useTheme() {
  const lire = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
  const theme = ref(lire())
  const observateur = new MutationObserver(() => { theme.value = lire() })
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  onBeforeUnmount(() => observateur.disconnect())
  return theme
}
