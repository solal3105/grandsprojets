<script setup>
import { SelectContent, SelectPortal, SelectScrollDownButton, SelectScrollUpButton, SelectViewport } from 'reka-ui'
import { ChevronDown, ChevronUp } from 'lucide-vue-next'
import { cn } from '@console/lib/utils.js'

const props = defineProps({
  position: { type: String, default: 'popper' },
  align: { type: String, default: 'start' },
  sideOffset: { type: Number, default: 4 },
  class: { type: null, default: undefined },
})
</script>

<template>
  <SelectPortal>
    <SelectContent
      :position="position"
      :align="align"
      :side-offset="position === 'popper' ? sideOffset : undefined"
      :class="cn('relative z-[280] max-h-96 min-w-32 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2', props.class)"
    >
      <SelectScrollUpButton class="flex cursor-default items-center justify-center py-1"><ChevronUp class="h-4 w-4" /></SelectScrollUpButton>
      <SelectViewport :class="cn('p-1', position === 'popper' && 'h-[--reka-select-trigger-height] w-full min-w-[--reka-select-trigger-width]')">
        <slot />
      </SelectViewport>
      <SelectScrollDownButton class="flex cursor-default items-center justify-center py-1"><ChevronDown class="h-4 w-4" /></SelectScrollDownButton>
    </SelectContent>
  </SelectPortal>
</template>
