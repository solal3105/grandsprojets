<script setup>
import { cn } from "cn";
import { Primitive } from "reka-ui";

/* Open Projets : `as` fait du titre d'une carte un vrai titre (h2, h3) pour
 * les lecteurs d'écran ; il reste une simple boîte par défaut, comme la CLI. */
const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
  as: { type: [String, Object], required: false, default: "div" },
});
</script>

<template>
  <Primitive
    :as="as"
    data-slot="card-title"
    :class="cn('text-base font-medium font-heading', props.class)"
  >
    <slot />
  </Primitive>
</template>
