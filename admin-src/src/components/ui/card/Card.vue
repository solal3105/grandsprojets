<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  as: { type: String, default: 'div' },
  class: { type: null, default: undefined },
})
</script>

<template>
  <component :is="as" :class="cn('rounded-xl border bg-card text-card-foreground shadow-sm', props.class)"><slot /></component>
</template>
