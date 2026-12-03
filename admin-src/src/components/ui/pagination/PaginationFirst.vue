<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowLeftDoubleIcon } from '@hugeicons/core-free-icons'
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { PaginationFirst, useForwardProps } from "reka-ui";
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
  <PaginationFirst
    data-slot="pagination-first"
    :class="cn(buttonVariants({ variant: 'ghost', size }), '', props.class)"
    v-bind="forwarded"
  >
    <slot>
      <HugeiconsIcon :icon="ArrowLeftDoubleIcon" :stroke-width="2" data-icon="inline-start" />
      <span class="hidden sm:block">Première</span>
    </slot>
  </PaginationFirst>
</template>
