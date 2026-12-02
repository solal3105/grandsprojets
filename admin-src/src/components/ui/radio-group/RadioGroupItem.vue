<script setup>
import { RadioGroupIndicator, RadioGroupItem } from 'reka-ui'
import { Circle } from 'lucide-vue-next'
import { cn } from '@console/lib/utils.js'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  value: { type: String, required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <RadioGroupItem
    v-bind="$attrs"
    :value="props.value"
    :class="cn('aspect-square size-4 shrink-0 rounded-full border border-primary text-primary shadow focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50', props.class)"
  >
    <RadioGroupIndicator class="flex items-center justify-center">
      <Circle class="size-2.5 fill-primary" />
    </RadioGroupIndicator>
  </RadioGroupItem>
</template>
