<script setup>
import { DialogDescription } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <DialogDescription :class="cn('text-sm text-muted-foreground', props.class)"><slot /></DialogDescription>
</template>
