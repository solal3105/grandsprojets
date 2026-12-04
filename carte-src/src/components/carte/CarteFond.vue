<script setup>
import maplibregl from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ApercuSurvol from '@/components/carte/ApercuSurvol.vue'
import { useCarte } from '@/composables/carte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@/composables/theme.js'
import { cameraDArrivee } from '@admin/carte/animer.js'
import { choisirFond, styleDuFond } from '@admin/carte/fonds.js'
import { garderNosCouches, relief, replierAttribution } from '@admin/carte/outils.js'
import { brancherPictos } from '@admin/carte/pictos.js'

/* La carte, en plein écran sous le panneau. Elle arrive sur la ville d'un
 * léger survol, suit le thème (le fond change, nos couches restent), garde
 * le centre de ce qu'on regarde hors de la place prise par le panneau, et
 * montre l'aperçu de ce que survole le pointeur (useInteraction). */
const props = defineProps({
  espace: { type: Object, required: true },
  fond: { type: String, default: null },
  marges: { type: Object, default: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) },
  relief: { type: Boolean, default: false },
  // Ce qu'une page règle de plus (les gestes à deux doigts d'une carte posée dans la page)
  options: { type: Object, default: () => ({}) },
})

const conteneur = ref()
const { map, prete, survol } = useCarte()
const { theme } = useTheme()
const sansAnimation = useSansAnimation()

const styleVoulu = () => styleDuFond(choisirFond(props.espace, theme.value, props.fond))

onMounted(async () => {
  const style = await styleVoulu()
  const m = new maplibregl.Map({
    container: conteneur.value,
    style,
    ...(sansAnimation.value ? { center: props.espace.centre, zoom: props.espace.zoom } : cameraDArrivee(props.espace)),
    attributionControl: { compact: true },
    maxPitch: 70,
    fadeDuration: 200,
    ...props.options,
  })
  // Les repères des points sont dessinés à la demande du style
  brancherPictos(m)
  // En développement, la carte se consulte depuis la console
  if (import.meta.env.DEV) window.__carte = m
  m.once('load', () => {
    replierAttribution(m)
    map.value = m
    prete.value = true
    // La place du panneau est prise en compte dès l'arrivée : la ville se pose au centre de ce qu'on voit
    if (sansAnimation.value) m.setPadding(props.marges)
    else m.easeTo({ zoom: props.espace.zoom, pitch: 0, bearing: 0, padding: props.marges, duration: 2600, easing: (t) => 1 - (1 - t) ** 4 })
  })
})

onBeforeUnmount(() => {
  prete.value = false
  map.value?.remove()
  map.value = null
})

watch([theme, () => props.fond], async () => {
  const m = map.value
  if (!m) return
  m.setStyle(await styleVoulu(), { transformStyle: garderNosCouches })
  m.once('style.load', () => relief(m, props.relief, theme.value))
})

watch(() => props.relief, (actif) => {
  const m = map.value
  if (!m) return
  relief(m, actif, theme.value)
  m.easeTo({ pitch: actif ? 58 : 0, bearing: actif ? -18 : 0, zoom: actif ? Math.max(m.getZoom(), 15) : m.getZoom(), duration: 1400 })
})

watch(() => props.marges, (marges) => map.value?.easeTo({ padding: marges, duration: 600 }), { deep: true })
</script>

<template>
  <!-- MapLibre pose `position: relative` sur son conteneur : il vit dans un cadre plein écran -->
  <div class="absolute inset-0">
    <div ref="conteneur" class="size-full" role="region" aria-label="Carte" />
    <ApercuSurvol :etat="survol" :marges="marges" />
  </div>
</template>
