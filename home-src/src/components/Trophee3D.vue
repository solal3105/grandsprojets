<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { useReducedMotion } from '../composables/useReducedMotion.js'

/* Le trophée idealCO en verre, en 3D dans la page (three.js, chargé seulement
 * quand le trophée approche de l'écran). Avant le chargement, sans WebGL ou
 * pour qui limite les animations : son rendu Blender, détouré, à la même place. */

const props = defineProps({
  modele: { type: String, required: true },
  affiche: { type: String, required: true },
  description: { type: String, required: true },
})

const boite = ref(null)
const toile = ref(null)
const vivant = ref(false)
const calme = useReducedMotion()
let scene = null
let chargement = null

async function monter() {
  if (chargement || calme.value) return
  chargement = import('../lib/trophee3d.js')
    .then(({ monterTrophee }) => monterTrophee(toile.value, props.modele))
    .then((s) => { scene = s; vivant.value = true })
    .catch(() => { chargement = null })
}

useIntersectionObserver(boite, ([e]) => {
  if (!e?.isIntersecting) { scene?.pause(); return }
  if (scene) scene.jouer()
  else monter()
}, { rootMargin: '200px' })

watch(calme, (oui) => { if (oui) { scene?.pause(); vivant.value = false } })
onBeforeUnmount(() => scene?.detruire())
</script>

<template>
  <div ref="boite" class="relative aspect-[4/5] touch-pan-y select-none" role="img" :aria-label="description">
    <img
      :src="affiche"
      alt=""
      width="720" height="900"
      loading="lazy"
      class="absolute inset-0 h-full w-full object-contain transition-opacity duration-700"
      :class="vivant ? 'opacity-0' : 'opacity-100'"
    />
    <canvas
      ref="toile"
      class="absolute inset-0 h-full w-full cursor-grab transition-opacity duration-700 active:cursor-grabbing"
      :class="vivant ? 'opacity-100' : 'opacity-0'"
    />
  </div>
</template>
