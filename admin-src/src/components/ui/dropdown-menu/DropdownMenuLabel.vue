<script setup>
import { DropdownMenuLabel } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <DropdownMenuLabel :class="cn('px-2 py-1.5 text-sm font-semibold', props.class)"><slot /></DropdownMenuLabel>
</template>
