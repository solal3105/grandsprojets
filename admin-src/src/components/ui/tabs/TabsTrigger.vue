<script setup>
import { TabsTrigger } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  value: { type: [String, Number], required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <TabsTrigger :value="value" :class="cn('inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow [&_svg]:size-4 [&_svg]:shrink-0', props.class)">
    <slot />
  </TabsTrigger>
</template>
