<script setup>
import { DropdownMenuSeparator } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <DropdownMenuSeparator :class="cn('-mx-1 my-1 h-px bg-muted', props.class)" />
</template>
