<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cn } from '@/lib/utils.js'
import { createMiniMap, pickBasemap } from '@/lib/carte.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { useTheme } from '@/lib/theme.js'

/* Une carte d'aperçu (le tracé d'un projet, le point d'un signalement), dans
 * le fond de l'espace et dans le style de la carte publique
 * (lib/carte.js). Elle se pose dès que `geojson` est connu,
 * cadrée sur lui ou sur `centre` et `zoom` ; `aplat` la montre vue de dessus.
 * Le fond configuré de l'espace prime sur le thème, comme sur la carte
 * publique. Sans WebGL, la carte s'efface et la page reste utilisable. */
const props = defineProps({
  geojson: { type: Object, default: null },
  styles: { type: Object, default: null },
  couleur: { type: String, default: '#0B0B0C' },
  centre: { type: Array, default: null },
  zoom: { type: Number, default: null },
  aplat: { type: Boolean, default: false },
  etiquette: { type: String, default: 'Carte d\'aperçu' },
  class: { type: null, default: undefined },
})
const { api, store } = inject('contexte')
const theme = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
let apercu = null
let fonds = []
let fondVille = null
let demontee = false
let posee = false
let taille = null

async function poser(geo) {
  if (posee || !geo || !conteneur.value) return
  posee = true
  if (!window.maplibregl) { indisponible.value = true; return }
  try {
    const { marque, fonds: liste } = await donneesEspace(api, store.city)
    if (demontee || !conteneur.value) return
    fonds = liste; fondVille = marque?.default_basemap || null
    const vue = vueEspace(marque)
    // La promesse ne se résout qu'au chargement du fond : refermée avant, la
    // carte est détruite aussitôt, sinon son contexte WebGL resterait vivant
    const creee = await createMiniMap({
      container: conteneur.value,
      center: props.centre || vue.centre,
      zoom: props.zoom || vue.zoom,
      basemap: pickBasemap(fonds, { preferred: fondVille, theme: theme.value }),
      geojson: geo,
      trackStyles: props.styles,
      fallbackColor: props.couleur,
      theme: theme.value,
      ...(props.aplat ? { pitch: 0, bearing: 0 } : {}),
    })
    if (demontee) { creee.destroy(); return }
    apercu = creee
    // Posée pendant une animation d'entrée, la carte a pu mesurer un cadre provisoire
    taille = new ResizeObserver(() => apercu?.map.resize())
    taille.observe(conteneur.value)
    apercu.map.resize()
    if (!props.centre) apercu.fitTo(geo)
  } catch (e) {
    console.warn('[administration] carte d\'aperçu', e)
    indisponible.value = true
  }
}
onMounted(() => poser(props.geojson))
watch(() => props.geojson, poser, { flush: 'post' })
watch(theme, (t) => apercu?.setTheme(t, fondVille ? null : pickBasemap(fonds, { theme: t })))
onBeforeUnmount(() => { demontee = true; taille?.disconnect(); apercu?.destroy(); apercu = null })
</script>

<template>
  <div v-if="!indisponible" ref="conteneur" role="img" :aria-label="etiquette" :class="cn('bg-muted', props.class)" />
</template>
