<script setup>
import { Label } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <Label :class="cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', props.class)">
    <slot />
  </Label>
</template>
