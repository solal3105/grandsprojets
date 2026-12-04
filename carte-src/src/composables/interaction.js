/* Le survol et le clic sur les couches d'une vue : l'entité survolée prend
 * l'état `survol` (le style l'épaissit), une bulle de verre dit son nom à
 * côté du pointeur, et le clic l'ouvre. Rien au survol sur un écran tactile. */
import maplibregl from 'maplibre-gl'
import { onBeforeUnmount, watch } from 'vue'
import { useCarte } from './carte.js'

/**
 * @param {object} options
 * @param {() => string[]} options.couches - les couches interactives
 * @param {string} options.source - leur source (pour l'état des entités)
 * @param {(f) => ({ titre: string, detail?: string } | null)} options.bulle - le texte de la bulle
 * @param {(f, e) => void} options.cliquer
 */
export function useInteraction({ couches, source, bulle, cliquer }) {
  const { map, prete } = useCarte()
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: 'op-bulle', maxWidth: '280px' })
  let survole = null
  let liees = null

  const eteindre = () => {
    if (survole != null && map.value?.getSource(source)) map.value.setFeatureState({ source, id: survole }, { survol: false })
    survole = null
  }
  const allumer = (id) => {
    if (id === survole) return
    eteindre()
    survole = id
    if (id != null) map.value.setFeatureState({ source, id }, { survol: true })
  }

  const surMouvement = (e) => {
    const f = e.features?.[0]
    if (!f) return
    map.value.getCanvas().style.cursor = 'pointer'
    allumer(f.id)
    const texte = bulle(f)
    if (!texte || !matchMedia('(hover: hover)').matches) return
    const el = document.createElement('div')
    const titre = document.createElement('strong')
    titre.textContent = texte.titre
    el.append(titre)
    if (texte.detail) {
      const detail = document.createElement('span')
      detail.textContent = texte.detail
      el.append(detail)
    }
    popup.setLngLat(e.lngLat).setDOMContent(el).addTo(map.value)
  }
  const surSortie = () => {
    if (map.value) map.value.getCanvas().style.cursor = ''
    eteindre()
    popup.remove()
  }
  const surClic = (e) => {
    const f = e.features?.[0]
    if (f) cliquer(f, e)
  }

  const lier = () => {
    const m = map.value
    if (!m?.style) return
    const ids = couches().filter((id) => m.getLayer(id))
    if (!ids.length) return
    liees = ids
    m.on('mousemove', ids, surMouvement)
    m.on('mouseleave', ids, surSortie)
    m.on('click', ids, surClic)
  }
  const delier = () => {
    const m = map.value
    if (!m || !liees) return
    m.off('mousemove', liees, surMouvement)
    m.off('mouseleave', liees, surSortie)
    m.off('click', liees, surClic)
    liees = null
  }

  /** Allume une entité depuis la liste (survol d'une ligne du panneau). */
  const montrer = (id) => (id == null ? eteindre() : map.value?.getSource(source) && allumer(id))

  watch(prete, (ok) => { if (ok) requestAnimationFrame(lier) }, { immediate: true })
  onBeforeUnmount(() => {
    delier()
    surSortie()
  })
  return { montrer, relier: () => { delier(); lier() } }
}
