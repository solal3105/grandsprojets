<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  as: { type: String, default: 'h3' },
  class: { type: null, default: undefined },
})
</script>

<template>
  <component :is="as" :class="cn('font-semibold leading-none tracking-tight', props.class)"><slot /></component>
</template>
