<script setup>
import { TabsContent } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  value: { type: [String, Number], required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <TabsContent :value="value" :class="cn('mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', props.class)">
    <slot />
  </TabsContent>
</template>
