<script setup>
// Adapté d'Inspira UI, Container Scroll Animation (MIT). La carte arrive
// inclinée et se redresse à mesure qu'on fait défiler la page, puis se fige.
import { computed, ref } from 'vue'
import { useElementBounding, useWindowSize } from '@vueuse/core'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  // Inclinaison de départ, en degrés
  angle: { type: Number, default: 18 },
})

const conteneur = ref(null)
const reduit = useReducedMotion()
const { height: hauteurFenetre, width: largeur } = useWindowSize()
const { top } = useElementBounding(conteneur)

// 0 quand le haut du bloc est en bas de l'écran, 1 quand il est remonté au
// tiers supérieur : l'animation se joue sur ce trajet, pas au-delà.
const progression = computed(() => {
  if (reduit.value || !hauteurFenetre.value) return 1
  const course = hauteurFenetre.value * 0.75
  const p = (hauteurFenetre.value - top.value) / course
  return Math.min(1, Math.max(0, p))
})
const mobile = computed(() => largeur.value < 768)
const style = computed(() => {
  const p = progression.value
  const [debut, fin] = mobile.value ? [0.92, 1] : [1.04, 1]
  return {
    transform: `rotateX(${(props.angle * (1 - p)).toFixed(2)}deg) scale(${(debut + (fin - debut) * p).toFixed(4)})`,
  }
})
</script>

<template>
  <div ref="conteneur" class="relative [perspective:1200px]">
    <div class="origin-top will-change-transform" :style="style">
      <slot />
    </div>
  </div>
</template>
