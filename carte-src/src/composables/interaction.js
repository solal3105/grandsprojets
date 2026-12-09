/* Le survol et le clic sur les couches d'une vue : l'entité survolée prend
 * l'état `survol` (le style l'épaissit), son aperçu suit le pointeur
 * (ApercuSurvol, posé par CarteFond), et le clic l'ouvre. Rien au survol sur
 * un écran tactile. En quittant une entité, l'aperçu attend un instant : passer
 * d'un tracé à son voisin ne le fait pas clignoter. */
import { onBeforeUnmount, watch } from 'vue'
import { useCarte } from './carte.js'

const ATTENTE = 90

/**
 * @param {object} options
 * @param {() => string[]} options.couches - les couches interactives
 * @param {string} options.source - leur source (pour l'état des entités)
 * @param {(f) => object | null} options.apercu - ce que montre l'aperçu (contenu d'ApercuSurvol)
 * @param {(f, e) => void} options.cliquer
 * @param {(f) => unknown} [options.cle] - l'entité de `source` qu'allume celle survolée (null : aucune)
 */
export function useInteraction({ couches, source, apercu, cliquer, cle = (f) => f.id }) {
  const { map, prete, survol, posees } = useCarte()
  let survole = null
  let liees = null
  let montre = false
  let minuteur = null

  const eteindre = () => {
    if (survole != null && map.value?.getSource(source)) map.value.setFeatureState({ source, id: survole }, { survol: false })
    survole = null
  }
  const allumer = (id) => {
    if (id === survole) return
    eteindre()
    survole = id
    if (id != null && map.value?.getSource(source)) map.value.setFeatureState({ source, id }, { survol: true })
  }
  const cacher = () => {
    clearTimeout(minuteur)
    if (montre) survol.value = null
    montre = false
  }

  const surMouvement = (e) => {
    const f = e.features?.[0]
    if (!f) return
    clearTimeout(minuteur)
    map.value.getCanvas().style.cursor = 'pointer'
    allumer(cle(f))
    const contenu = matchMedia('(hover: hover)').matches ? apercu(f) : null
    if (!contenu) return cacher()
    montre = true
    survol.value = { x: e.point.x, y: e.point.y, contenu }
  }
  const surSortie = () => {
    if (map.value) map.value.getCanvas().style.cursor = ''
    eteindre()
    clearTimeout(minuteur)
    minuteur = setTimeout(cacher, ATTENTE)
  }
  const surClic = (e) => {
    const f = e.features?.[0]
    if (!f) return
    cacher()
    cliquer(f, e)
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
    // Glisser la carte emporte ce qu'on survolait : l'aperçu s'efface
    m.on('dragstart', cacher)
  }
  const delier = () => {
    const m = map.value
    if (!m || !liees) return
    m.off('mousemove', liees, surMouvement)
    m.off('mouseleave', liees, surSortie)
    m.off('click', liees, surClic)
    m.off('dragstart', cacher)
    liees = null
  }

  /** Allume une entité depuis la liste (survol d'une ligne du panneau). */
  const montrer = (id) => (id == null ? eteindre() : map.value?.getSource(source) && allumer(id))

  // Les couches arrivent avec leurs données, parfois après un changement de fond
  watch([prete, posees], ([ok]) => {
    if (!ok) return
    delier()
    lier()
  }, { immediate: true })
  onBeforeUnmount(() => {
    delier()
    if (map.value) map.value.getCanvas().style.cursor = ''
    eteindre()
    cacher()
  })
  return { montrer }
}
