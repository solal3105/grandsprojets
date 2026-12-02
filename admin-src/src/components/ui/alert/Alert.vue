<script setup>
import { cn } from '@console/lib/utils.js'
import { alertVariants } from '.'

const props = defineProps({
  variant: { type: String, default: undefined },
  class: { type: null, default: undefined },
})
</script>

<template>
  <div role="alert" :class="cn(alertVariants({ variant }), props.class)"><slot /></div>
</template>
