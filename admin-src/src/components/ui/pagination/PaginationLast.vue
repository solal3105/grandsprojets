<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRightDoubleIcon } from '@hugeicons/core-free-icons'
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { PaginationLast, useForwardProps } from "reka-ui";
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
  <PaginationLast
    data-slot="pagination-last"
    :class="cn(buttonVariants({ variant: 'ghost', size }), '', props.class)"
    v-bind="forwarded"
  >
    <slot>
      <span class="hidden sm:block">Dernière</span>
      <HugeiconsIcon :icon="ArrowRightDoubleIcon" :stroke-width="2" data-icon="inline-end" />
    </slot>
  </PaginationLast>
</template>
