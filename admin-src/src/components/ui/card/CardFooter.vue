<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <div :class="cn('flex items-center p-6 pt-0', props.class)"><slot /></div>
</template>
