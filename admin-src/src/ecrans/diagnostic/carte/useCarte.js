import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { ATTRIBUTION, fondDeCarte } from '../lib/fond.js'

/* Une carte MapLibre du diagnostic, posée dans `conteneur` sur le fond IGN
 * clair ou sombre selon le thème de l'administration. `poser(map)` est rejoué
 * à chaque style posé, à l'ouverture puis à chaque changement de thème : la
 * page y remet ses calques. `etat` : attente, prete ou indisponible (MapLibre
 * absent, ou fond de carte injoignable). */
export function useCarte(conteneur, { sombre, vue, interactive = true, poser }) {
  const map = shallowRef(null)
  const etat = ref('attente')
  let observateur = null, demontee = false

  onMounted(async () => {
    if (!window.maplibregl) { etat.value = 'indisponible'; return }
    try {
      const style = await fondDeCarte(sombre.value)
      if (demontee || !conteneur.value) return
      const m = new window.maplibregl.Map({
        container: conteneur.value, style, ...vue(), interactive, attributionControl: false, fadeDuration: 0, dragRotate: false, pitchWithRotate: false,
      })
      m.touchZoomRotate?.disableRotation()
      m.addControl(new window.maplibregl.AttributionControl({ compact: true, customAttribution: ATTRIBUTION }), 'bottom-right')
      m.on('style.load', () => { etat.value = 'prete'; poser(m) })
      m.on('error', (e) => console.debug('[diagnostic] carte', e.error?.message || e))
      observateur = new ResizeObserver(() => m.resize())
      observateur.observe(conteneur.value)
      // Pour les essais pilotés : la carte se retrouve depuis son conteneur.
      conteneur.value.__carte = m
      map.value = m
    } catch (e) {
      console.warn('[diagnostic] fond de carte', e)
      etat.value = 'indisponible'
    }
  })

  watch(sombre, async (s) => {
    if (!map.value) return
    const style = await fondDeCarte(s).catch(() => null)
    if (!style || demontee) return
    etat.value = 'attente'
    map.value.setStyle(style, { diff: false })
  })

  onBeforeUnmount(() => {
    demontee = true
    observateur?.disconnect()
    try { map.value?.remove() } catch { /* carte déjà retirée */ }
    map.value = null
  })

  return { map, etat }
}
