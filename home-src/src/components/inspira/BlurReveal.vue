<script setup>
// Adapté d'Inspira UI, Blur Reveal (MIT). Chaque enfant direct apparaît en
// sortant du flou, l'un après l'autre, une seule fois.
import { Motion } from 'motion-v'
import { useSlots, computed } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  duration: { type: Number, default: 0.8 },
  delay: { type: Number, default: 0.12 },
  blur: { type: String, default: '12px' },
  yOffset: { type: Number, default: 16 },
  as: { type: String, default: 'div' },
})

const slots = useSlots()
const reduit = useReducedMotion()
// Les fragments (v-for, v-if) sont aplatis : chaque élément réel est animé.
const enfants = computed(() => {
  const aplatir = (n) => n.flatMap((v) => (Array.isArray(v.children) && typeof v.type === 'symbol' ? aplatir(v.children) : [v]))
  return slots.default ? aplatir(slots.default()) : []
})
</script>

<template>
  <component :is="as">
    <template v-if="reduit">
      <component :is="enfant" v-for="(enfant, i) in enfants" :key="i" />
    </template>
    <template v-else>
      <Motion
        v-for="(enfant, i) in enfants" :key="i"
        as="div"
        :initial="{ opacity: 0, filter: `blur(${blur})`, y: yOffset }"
        :while-in-view="{ opacity: 1, filter: 'blur(0px)', y: 0 }"
        :in-view-options="{ once: true, amount: 0.2 }"
        :transition="{ duration, ease: [0.16, 1, 0.3, 1], delay: delay * i }"
      >
        <component :is="enfant" />
      </Motion>
    </template>
  </component>
</template>
