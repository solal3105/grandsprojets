<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <td :class="cn('p-2 align-middle', props.class)"><slot /></td>
</template>
