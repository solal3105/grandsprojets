<script setup>
import { Primitive } from 'reka-ui'
import { cn } from '@console/lib/utils.js'
import { buttonVariants } from '.'

const props = defineProps({
  variant: { type: String, default: undefined },
  size: { type: String, default: undefined },
  as: { type: [String, Object], default: 'button' },
  asChild: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
</script>

<template>
  <Primitive :as="as" :as-child="asChild" :type="as === 'button' && !asChild ? ($attrs.type || 'button') : undefined" :class="cn(buttonVariants({ variant, size }), props.class)">
    <slot />
  </Primitive>
</template>
