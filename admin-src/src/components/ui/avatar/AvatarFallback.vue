<script setup>
import { AvatarFallback } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <AvatarFallback :class="cn('flex h-full w-full items-center justify-center rounded-full bg-muted text-xs font-medium', props.class)"><slot /></AvatarFallback>
</template>
