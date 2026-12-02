<script setup>
// Adapté d'Inspira UI, Lens (MIT). Au survol de la souris, un disque grossit
// ce qui est sous le pointeur. Le contenu est rendu une seconde fois, agrandi
// autour du pointeur et découpé en disque. Le second rendu n'est créé qu'au
// premier survol, et rien ne se passe au doigt : sur un écran tactile, la
// capture reste telle quelle. La loupe remplit son parent, qui doit être
// positionné et avoir sa taille.
import { computed, ref } from 'vue'

const props = defineProps({
  zoom: { type: Number, default: 2.2 },
  // Diamètre du disque, en pixels
  taille: { type: Number, default: 220 },
})

const racine = ref(null)
const ouverte = ref(false)
const montee = ref(false)
const x = ref(0)
const y = ref(0)

function suivre(e) {
  if (e.pointerType !== 'mouse') return
  const r = racine.value.getBoundingClientRect()
  x.value = e.clientX - r.left
  y.value = e.clientY - r.top
  montee.value = true
  ouverte.value = true
}
function fermer() { ouverte.value = false }

const rayon = computed(() => props.taille / 2)
const masque = computed(() => ({ '--x': `${x.value}px`, '--y': `${y.value}px`, '--r': `${rayon.value}px` }))
const agrandi = computed(() => ({ transform: `scale(${props.zoom})`, transformOrigin: `${x.value}px ${y.value}px` }))
const cercle = computed(() => ({
  width: `${props.taille}px`, height: `${props.taille}px`,
  transform: `translate(${x.value - rayon.value}px, ${y.value - rayon.value}px)`,
}))
</script>

<template>
  <div
    ref="racine" class="absolute inset-0 overflow-hidden" :class="{ 'cursor-none': ouverte }"
    @pointerenter="suivre" @pointermove="suivre" @pointerleave="fermer"
  >
    <slot />
    <div
      v-if="montee" aria-hidden="true"
      class="pointer-events-none absolute inset-0 transition-opacity duration-200"
      :class="ouverte ? 'opacity-100' : 'opacity-0'"
    >
      <div class="disque absolute inset-0" :style="masque">
        <div class="absolute inset-0" :style="agrandi"><slot /></div>
      </div>
      <div class="absolute left-0 top-0 rounded-full shadow-flottant ring-1 ring-black/10" :style="cercle" />
    </div>
  </div>
</template>

<style scoped>
/* Le disque : seul ce qui est sous le pointeur reste du second rendu */
.disque {
  -webkit-mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), black calc(100% - 1px), transparent 100%);
  mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), black calc(100% - 1px), transparent 100%);
}
</style>
