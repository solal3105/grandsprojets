<script setup>
import { TabsList } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <TabsList :class="cn('inline-flex h-9 max-w-full items-center justify-center overflow-x-auto rounded-lg bg-muted p-1 text-muted-foreground', props.class)">
    <slot />
  </TabsList>
</template>
