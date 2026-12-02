<script setup>
import { onMounted, ref } from 'vue'
import { nombre } from '@/lib/reponse.js'

/* Un chiffre qui monte jusqu'à sa valeur à l'apparition (le Number Ticker
 * d'Inspira UI, sans bibliothèque). Sans animation, il s'affiche d'emblée. */
const props = defineProps({ valeur: { type: Number, required: true }, duree: { type: Number, default: 1200 } })
const affiche = ref(props.valeur)
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const debut = performance.now()
  const pas = (t) => {
    const x = Math.min(1, (t - debut) / props.duree)
    affiche.value = Math.round(props.valeur * (1 - Math.pow(1 - x, 4)))
    if (x < 1) requestAnimationFrame(pas)
  }
  affiche.value = 0
  requestAnimationFrame(pas)
})
</script>

<template>
  <span class="tabular-nums">{{ nombre(affiche) }}</span>
</template>
