import { inject, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { pickBasemap } from './carte/fonds.js'
import { changerFond, nouvelleCarte } from './carte/nouvelle.js'
import { donneesEspace, vueEspace } from './espace.js'
import { useTheme } from './theme.js'

/**
 * Une carte posée sur le fond de l'espace ouvert, comme sa carte publique : le
 * fond que l'espace a choisi, sinon celui du thème, qui suit la bascule clair
 * ou sombre en gardant nos couches. `carte` ne vaut la carte qu'une fois son
 * fond chargé : on y pose ses couches dans un `watch(carte, ...)`.
 * `indisponible` dit que le navigateur ne sait pas la dessiner (WebGL) : la
 * page reste utilisable sans elle.
 * @param {import('vue').Ref<HTMLElement>} conteneur
 * @param {object} [options]
 * @param {(vue: { centre: number[], zoom: number }) => object} [options.reglages] - ce que MapLibre reçoit en plus (nouvelleCarte)
 * @param {(map: object, theme: string) => void} [options.surTheme] - ce qui suit le thème une fois le fond posé
 * @param {() => boolean} [options.prete] - attendre que ce soit vrai pour ouvrir la carte
 */
export function useCarteEspace(conteneur, { reglages = () => ({}), surTheme = () => {}, prete = () => true } = {}) {
  const { api, store } = inject('contexte')
  const theme = useTheme()
  const carte = shallowRef(null)
  const indisponible = ref(false)
  let fonds = []
  let fondVille = null
  let fondPose = null
  let ouverte = false
  let demontee = false
  let taille = null
  let instance = null

  const fond = (t) => pickBasemap(fonds, { preferred: fondVille, theme: t })

  async function ouvrir() {
    if (ouverte || !prete() || !conteneur.value) return
    ouverte = true
    try {
      const { marque, fonds: liste } = await donneesEspace(api, store.city)
      if (demontee || !conteneur.value) return
      fonds = liste
      fondVille = marque?.default_basemap || null
      fondPose = fond(theme.value)
      const vue = vueEspace(marque)
      const m = await nouvelleCarte(conteneur.value, fondPose, { center: vue.centre, zoom: vue.zoom, ...reglages(vue) })
      if (demontee) { m.remove(); return }
      instance = m
      // Pour les essais pilotés : la carte se retrouve depuis son conteneur
      conteneur.value.__carte = m
      // Montrée après coup (bascule liste et carte sur téléphone) ou redimensionnée : elle reprend sa taille
      taille = new ResizeObserver(() => m.resize())
      taille.observe(conteneur.value)
      m.on('error', (e) => console.debug('[administration] carte', e?.error?.message))
      m.once('load', () => { if (!demontee) { m.resize(); carte.value = m } })
    } catch (e) {
      console.warn('[administration] la carte ne peut pas s\'afficher', e)
      indisponible.value = true
    }
  }

  onMounted(ouvrir)
  watch(prete, ouvrir)
  watch(theme, async (t) => {
    const m = carte.value
    if (!m) return
    const nouveau = fond(t)
    if (nouveau !== fondPose) {
      fondPose = nouveau
      m.once('style.load', () => surTheme(m, t))
      await changerFond(m, nouveau)
    } else surTheme(m, t)
  })
  onBeforeUnmount(() => {
    demontee = true
    taille?.disconnect()
    try { instance?.remove() } catch { /* carte déjà retirée */ }
    carte.value = null
  })

  return { carte, indisponible, theme }
}
