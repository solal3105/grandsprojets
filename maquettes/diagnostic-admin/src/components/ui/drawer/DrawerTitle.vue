<script setup>
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { DrawerTitle } from "reka-ui";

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
  <DrawerTitle
    data-slot="drawer-title"
    v-bind="delegatedProps"
    :class="
      cn('text-foreground text-base font-medium cn-font-heading', props.class)
    "
  >
    <slot />
  </DrawerTitle>
</template>
