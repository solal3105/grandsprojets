<script setup>
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { SelectSeparator } from "reka-ui";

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
  <SelectSeparator
    data-slot="select-separator"
    v-bind="delegatedProps"
    :class="
      cn('bg-border -mx-1.5 my-1.5 h-px pointer-events-none', props.class)
    "
  />
</template>
