import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { reposerFond } from '@/lib/carte/fond-pose.js'
import { nouvelleCarte } from '@/lib/carte/nouvelle.js'
import { stylePose } from '@/lib/carte/outils.js'

/* Une carte du diagnostic, posée dans `conteneur` sur le fond `fond` (fond.js :
 * le plan gris, clair ou sombre, ou la vue satellite, selon le thème et la
 * vue de la conversation), avec les encres `sombre`. `poser(map)` est rejoué à
 * chaque fond posé, à l'ouverture puis à chaque changement de plan ou
 * d'encres : la page y remet ses calques. Une autre lumière ou les volumes,
 * sur le même plan et avec les mêmes encres, se règlent sans recharger la
 * carte. `etat` : attente, prete ou indisponible (le navigateur ne sait pas
 * dessiner la carte). */
export function useCarte(conteneur, { fond, sombre, vue, interactive = true, poser }) {
  const map = shallowRef(null)
  const etat = ref('attente')
  let observateur = null, demontee = false

  onMounted(() => {
    if (!conteneur.value) return
    try {
      const m = nouvelleCarte(conteneur.value, fond.value, {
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

  watch([fond, sombre], ([f, s], [f0, s0]) => {
    const m = map.value
    if (!m || demontee) return
    if (f.style_url === f0.style_url && s === s0) {
      if (JSON.stringify(f.config) === JSON.stringify(f0.config)) return
      if (stylePose(m)) { m.setConfig('basemap', f.config); return }
    }
    etat.value = 'attente'
    reposerFond(m, f)
  })

  onBeforeUnmount(() => {
    demontee = true
    observateur?.disconnect()
    try { map.value?.remove() } catch { /* carte déjà retirée */ }
    map.value = null
  })

  return { map, etat }
}
