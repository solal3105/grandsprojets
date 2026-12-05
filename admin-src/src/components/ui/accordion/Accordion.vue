<script setup>
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { AccordionRoot, useForwardPropsEmits } from "reka-ui";

const props = defineProps({
  collapsible: { type: Boolean, required: false },
  disabled: { type: Boolean, required: false },
  dir: { type: String, required: false },
  orientation: { type: String, required: false },
  unmountOnHide: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: [String, Object, Function], required: false },
  type: { type: String, required: false },
  modelValue: { type: [String, Array], required: false },
  defaultValue: { type: [String, Array], required: false },
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});
const emits = defineEmits(["update:modelValue"]);

const delegatedProps = reactiveOmit(props, "class");
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <AccordionRoot
    v-slot="slotProps"
    data-slot="accordion"
    v-bind="forwarded"
    :class="
      cn('overflow-hidden rounded-2xl border flex w-full flex-col', props.class)
    "
  >
    <slot v-bind="slotProps" />
  </AccordionRoot>
</template>
