<script setup>
import { cn } from '@console/lib/utils.js'

defineOptions({ inheritAttrs: false })
const valeur = defineModel({ type: String, default: undefined })
const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <textarea
    v-model="valeur"
    v-bind="$attrs"
    :class="cn('flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm', props.class)"
  />
</template>
