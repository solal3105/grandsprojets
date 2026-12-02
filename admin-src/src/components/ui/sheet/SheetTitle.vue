<script setup>
import { DialogTitle } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <DialogTitle :class="cn('text-lg font-semibold text-foreground', props.class)"><slot /></DialogTitle>
</template>
