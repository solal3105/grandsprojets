<script setup>
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import { AccordionContent } from "reka-ui";

const props = defineProps({
  forceMount: { type: Boolean, required: false },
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
  <AccordionContent
    data-slot="accordion-content"
    v-bind="delegatedProps"
    class="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up px-4 text-sm overflow-hidden"
  >
    <div
      :class="
        cn(
          'pt-0 pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
          props.class,
        )
      "
    >
      <slot />
    </div>
  </AccordionContent>
</template>
