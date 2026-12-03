<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { MoreHorizontalCircle01Icon } from '@hugeicons/core-free-icons'
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { PaginationEllipsis } from "reka-ui";

const props = defineProps({
  asChild: { type: Boolean, required: false },
  as: { type: [String, Object, Function], required: false },
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <PaginationEllipsis
    data-slot="pagination-ellipsis"
    v-bind="delegatedProps"
    :class="
      cn(
        'size-9 [&_svg:not([class*=size-])]:size-4 flex items-center justify-center',
        props.class,
      )
    "
  >
    <slot>
      <HugeiconsIcon :icon="MoreHorizontalCircle01Icon" :stroke-width="2" />
      <span class="sr-only">Autres pages</span>
    </slot>
  </PaginationEllipsis>
</template>
