<script setup>
import { DropdownMenuItem } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  inset: { type: Boolean, default: false },
  variant: { type: String, default: 'default' },
  class: { type: null, default: undefined },
})
</script>

<template>
  <DropdownMenuItem :class="cn('relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0', inset && 'pl-8', variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive', props.class)">
    <slot />
  </DropdownMenuItem>
</template>
