<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <div :class="cn('flex flex-col gap-y-1.5 text-left', props.class)"><slot /></div>
</template>
