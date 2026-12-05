import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { nouvelleCarte, reposerFond } from '@/lib/carte/nouvelle.js'
import { fondDiagnostic } from '../lib/fond.js'

/* Une carte du diagnostic, posée dans `conteneur` sur le fond gris clair ou
 * sombre selon le thème de l'administration. `poser(map)` est rejoué à chaque
 * fond posé, à l'ouverture puis à chaque changement de thème : la page y remet
 * ses calques, aux couleurs du thème. `etat` : attente, prete ou indisponible
 * (le navigateur ne sait pas dessiner la carte). */
export function useCarte(conteneur, { sombre, vue, interactive = true, poser }) {
  const map = shallowRef(null)
  const etat = ref('attente')
  let observateur = null, demontee = false

  onMounted(() => {
    if (!conteneur.value) return
    try {
      const m = nouvelleCarte(conteneur.value, fondDiagnostic(sombre.value), {
        navigation: false, ...vue(), interactive, fadeDuration: 0, dragRotate: false, pitchWithRotate: false,
      })
      m.touchZoomRotate?.disableRotation()
      m.on('style.load', () => { etat.value = 'prete'; poser(m) })
      m.on('error', (e) => console.debug('[diagnostic] carte', e.error?.message || e))
      observateur = new ResizeObserver(() => m.resize())
      observateur.observe(conteneur.value)
      // Pour les essais pilotés : la carte se retrouve depuis son conteneur.
      conteneur.value.__carte = m
      map.value = m
    } catch (e) {
      console.warn('[diagnostic] carte', e)
      etat.value = 'indisponible'
    }
  })

  watch(sombre, (s) => {
    if (!map.value || demontee) return
    etat.value = 'attente'
    reposerFond(map.value, fondDiagnostic(s))
  })

  onBeforeUnmount(() => {
    demontee = true
    observateur?.disconnect()
    try { map.value?.remove() } catch { /* carte déjà retirée */ }
    map.value = null
  })

  return { map, etat }
}
