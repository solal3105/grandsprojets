<script setup>
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const coche = defineModel({ type: Boolean, default: false })
const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <SwitchRoot
    v-model="coche"
    :class="cn('peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input', props.class)"
  >
    <SwitchThumb class="pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0" />
  </SwitchRoot>
</template>
