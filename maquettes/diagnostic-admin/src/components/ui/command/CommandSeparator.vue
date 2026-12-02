<script setup>
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { Separator } from "reka-ui";

const props = defineProps({
  orientation: { type: String, required: false },
  decorative: { type: Boolean, required: false },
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
  <Separator
    data-slot="command-separator"
    v-bind="delegatedProps"
    :class="cn('bg-border/50 my-1.5 h-px', props.class)"
  >
    <slot />
  </Separator>
</template>
