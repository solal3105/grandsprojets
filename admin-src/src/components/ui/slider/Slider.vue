<script setup>
import { computed } from 'vue'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

/* Un curseur sur une valeur (Slider de shadcn-vue). reka-ui travaille sur une
 * liste de valeurs : on n'en garde qu'une, celle du modèle. */
defineOptions({ inheritAttrs: false })
const valeur = defineModel({ type: Number, required: true })
const props = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  class: { type: null, default: undefined },
})
const liste = computed({ get: () => [valeur.value], set: (v) => { valeur.value = v[0] } })
</script>

<template>
  <SliderRoot v-model="liste" :min="min" :max="max" :step="step" :class="cn('relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50', props.class)">
    <SliderTrack class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20">
      <SliderRange class="absolute h-full bg-primary" />
    </SliderTrack>
    <SliderThumb v-bind="$attrs" class="block size-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
  </SliderRoot>
</template>
