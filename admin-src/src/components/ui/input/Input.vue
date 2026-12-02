<script setup>
import { cn } from '@console/lib/utils.js'

defineOptions({ inheritAttrs: false })
const valeur = defineModel({ type: [String, Number], default: undefined })
const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <input
    v-model="valeur"
    v-bind="$attrs"
    :class="cn('flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 md:text-sm', props.class)"
  >
</template>
