<script setup>
import { SelectSeparator } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <SelectSeparator :class="cn('-mx-1 my-1 h-px bg-muted', props.class)" />
</template>
