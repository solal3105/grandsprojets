<script setup>
import 'maplibre-gl/dist/maplibre-gl.css'
import './scene.css'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@/composables/theme.js'
import { creerScene, webglDisponible } from '@/lib/demo/scene.js'

/* Le fond de la démo : la scène de carte (lib/demo/scene.js), sur tout
 * l'écran, derrière le bandeau et l'établi. Sans WebGL (vieux navigateur,
 * écran de salon mal réglé), un fond calme la remplace et le récit continue
 * sans elle. La scène prête est rendue à la page par `prete`. */
const emit = defineEmits(['prete'])

const cadre = ref()
const repli = ref(false)
const sansAnimation = useSansAnimation()
const { theme } = useTheme()
let scene = null
let demonte = false

onMounted(async () => {
  if (!webglDisponible()) { repli.value = true; return }
  try {
    const s = await creerScene(cadre.value, { theme: theme.value, sansAnimation: () => sansAnimation.value })
    if (demonte) { s.detruire(); return }
    scene = s
    // En développement, la scène se laisse examiner depuis la console
    if (import.meta.env.DEV) window.__sceneDemo = s
    emit('prete', s)
  } catch (e) {
    console.warn('[demo] scène de carte indisponible', e)
    repli.value = true
  }
})

watch(theme, (t) => scene?.changerTheme(t))

onBeforeUnmount(() => {
  demonte = true
  scene?.detruire()
})
</script>

<template>
  <div class="fixed inset-0 overflow-hidden bg-background" aria-hidden="true">
    <!-- MapLibre impose `position: relative` à son conteneur : il remplit un cadre placé -->
    <div class="absolute inset-0">
      <div ref="cadre" class="size-full" />
    </div>
    <div v-if="repli" class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--mod-carte)_14%,transparent),transparent_65%)]" />
  </div>
</template>
