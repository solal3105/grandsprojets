<script setup>
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import { Check } from 'lucide-vue-next'
import { cn } from '@console/lib/utils.js'

const coche = defineModel({ type: [Boolean, String], default: false })
const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <CheckboxRoot
    v-model="coche"
    :class="cn('peer size-4 shrink-0 rounded-[4px] border border-input shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground', props.class)"
  >
    <CheckboxIndicator class="flex items-center justify-center text-current">
      <Check class="size-3.5" />
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
