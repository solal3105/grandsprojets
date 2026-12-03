<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { PaginationNext, useForwardProps } from "reka-ui";
import { buttonVariants } from '@/components/ui/button';

const props = defineProps({
  asChild: { type: Boolean, required: false },
  as: { type: [String, Object, Function], required: false },
  size: { type: null, required: false, default: "default" },
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const delegatedProps = reactiveOmit(props, "class", "size");
const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <PaginationNext
    data-slot="pagination-next"
    :class="
      cn(buttonVariants({ variant: 'ghost', size }), 'pr-2!', props.class)
    "
    v-bind="forwarded"
  >
    <slot>
      <span class="hidden sm:block">Suivante</span>
      <HugeiconsIcon :icon="ArrowRight01Icon" :stroke-width="2" data-icon="inline-end" />
    </slot>
  </PaginationNext>
</template>
