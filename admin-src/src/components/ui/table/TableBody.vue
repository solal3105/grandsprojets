<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <tbody :class="cn('[&_tr:last-child]:border-0', props.class)"><slot /></tbody>
</template>
