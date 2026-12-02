<script setup>
// Adapté d'Inspira UI, Text Generate Effect (MIT). Les mots apparaissent un à
// un quand le texte entre à l'écran, comme une question qu'on tape.
import { computed, ref, watch } from 'vue'
import { useElementVisibility } from '@vueuse/core'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  words: { type: String, required: true },
  duration: { type: Number, default: 0.5 },
  pas: { type: Number, default: 90 },
  as: { type: String, default: 'p' },
})

const bloc = ref(null)
const visible = useElementVisibility(bloc)
const reduit = useReducedMotion()
const montres = ref(0)
const mots = computed(() => props.words.split(' '))

watch(visible, (v) => {
  if (!v || montres.value) return
  if (reduit.value) { montres.value = mots.value.length; return }
  mots.value.forEach((_, i) => setTimeout(() => { montres.value = i + 1 }, i * props.pas))
}, { immediate: true })
</script>

<template>
  <component :is="as" ref="bloc" :aria-label="words">
    <span
      v-for="(mot, i) in mots" :key="i"
      aria-hidden="true"
      class="inline-block transition-[opacity,filter] ease-out"
      :style="{ transitionDuration: `${duration}s`, opacity: i < montres ? 1 : 0, filter: i < montres ? 'blur(0)' : 'blur(8px)' }"
    >{{ mot }}&nbsp;</span>
  </component>
</template>
