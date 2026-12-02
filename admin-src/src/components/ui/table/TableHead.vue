<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <th :class="cn('h-10 whitespace-nowrap px-2 text-left align-middle font-medium text-muted-foreground', props.class)"><slot /></th>
</template>
