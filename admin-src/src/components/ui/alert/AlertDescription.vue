<script setup>
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <div :class="cn('col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed', props.class)"><slot /></div>
</template>
