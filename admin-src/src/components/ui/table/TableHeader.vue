<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <thead :class="cn('[&_tr]:border-b', props.class)"><slot /></thead>
</template>
