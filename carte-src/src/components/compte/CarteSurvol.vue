<script setup>
import maplibregl from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@/composables/theme.js'
import { cameraDArrivee } from '@admin/carte/animer.js'
import { pickBasemap, styleDuFond } from '@admin/carte/fonds.js'
import { replierAttribution } from '@admin/carte/outils.js'
import { lireFonds } from '@/lib/donnees/espace.js'

/* La carte derrière les pages de compte : la France vue de haut, qui tourne
 * lentement. Une fois la session ouverte, elle vole jusqu'à la ville de la
 * personne et s'arrête là où la carte de cette ville commence
 * (cameraDArrivee) : on passe de l'une à l'autre sans saut. Sans WebGL ou
 * sans réseau, la page garde son fond, rien n'en dépend. */
const props = defineProps({
  marges: { type: Object, default: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) },
  zoom: { type: Number, default: 5.4 },
})

const FRANCE = [2.45, 46.55]
const TOUR = 360 / 720 // degrés par seconde : un tour en douze minutes
const AUCUNE = { top: 0, right: 0, bottom: 0, left: 0 }

const conteneur = ref()
const visible = ref(false)
const { theme } = useTheme()
const sansAnimation = useSansAnimation()
let carte = null
let image = 0

const styleVoulu = async () => styleDuFond(pickBasemap(await lireFonds(), { theme: theme.value }))

function tourner() {
  cancelAnimationFrame(image)
  if (sansAnimation.value || !carte) return
  let avant = performance.now()
  const pas = (maintenant) => {
    carte.setBearing(carte.getBearing() + ((maintenant - avant) / 1000) * TOUR)
    avant = maintenant
    image = requestAnimationFrame(pas)
  }
  image = requestAnimationFrame(pas)
}

onMounted(async () => {
  try {
    carte = new maplibregl.Map({
      container: conteneur.value,
      style: await styleVoulu(),
      center: FRANCE,
      zoom: props.zoom,
      pitch: sansAnimation.value ? 0 : 38,
      bearing: sansAnimation.value ? 0 : -16,
      interactive: false,
      attributionControl: { compact: true },
      fadeDuration: 0,
    })
    carte.setPadding(props.marges)
    carte.once('load', () => {
      replierAttribution(carte)
      visible.value = true
      tourner()
    })
  } catch (e) {
    console.warn('[compte] la carte de fond n\'a pas pu s\'ouvrir :', e)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(image)
  carte?.remove()
})

watch(theme, async () => carte?.setStyle(await styleVoulu()))
watch(() => props.marges, (marges) => carte?.setPadding(marges), { deep: true })
watch(() => props.zoom, (zoom) => carte?.setZoom(zoom))
watch(sansAnimation, tourner)

/** Vole jusqu'au point de départ de la carte d'un espace ; rend la main à l'arrivée. */
function voler(espace) {
  return new Promise((arrivee) => {
    if (!carte || !visible.value || sansAnimation.value) return arrivee()
    cancelAnimationFrame(image)
    const garde = setTimeout(arrivee, 3600)
    carte.once('moveend', () => {
      clearTimeout(garde)
      arrivee()
    })
    carte.flyTo({ ...cameraDArrivee(espace), padding: AUCUNE, duration: 2600, curve: 1.6, essential: true })
  })
}

defineExpose({ voler })
</script>

<template>
  <!-- MapLibre pose `position: relative` sur son conteneur : il vit dans un cadre plein écran -->
  <div class="absolute inset-0 overflow-hidden bg-muted">
    <div
      ref="conteneur"
      class="size-full transition-opacity duration-1000 ease-sortie"
      :class="visible ? 'opacity-100' : 'opacity-0'"
    />
  </div>
</template>
