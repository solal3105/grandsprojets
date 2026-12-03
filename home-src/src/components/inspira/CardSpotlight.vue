<script setup>
// Adapté d'Inspira UI, Card Spotlight (MIT). Un halo suit le pointeur sur la
// carte ; sa couleur est celle du module que la carte présente.
import { computed, ref } from 'vue'

const props = defineProps({
  as: { type: [String, Object], default: 'div' },
  gradientSize: { type: Number, default: 320 },
  gradientColor: { type: String, default: 'rgba(0,0,0,0.06)' },
  slotClass: { type: String, default: '' },
})

const x = ref(-1000)
const y = ref(-1000)
function suivre(e) {
  const r = e.currentTarget.getBoundingClientRect()
  x.value = e.clientX - r.left
  y.value = e.clientY - r.top
}
function quitter() { x.value = -1000; y.value = -1000 }
const fond = computed(() => `radial-gradient(${props.gradientSize}px circle at ${x.value}px ${y.value}px, ${props.gradientColor}, transparent 70%)`)
</script>

<template>
  <component :is="as" class="group relative overflow-hidden" @mousemove="suivre" @mouseleave="quitter">
    <div
      class="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      :style="{ background: fond }"
      aria-hidden="true"
    />
    <div class="relative z-10 h-full" :class="slotClass"><slot /></div>
  </component>
</template>
