<script setup>
import { cn } from "cn";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});
</script>

<template>
  <div
    data-slot="sidebar-header"
    data-sidebar="header"
    :class="
      cn('gap-2 p-2 [--radius:var(--radius-xl)] flex flex-col', props.class)
    "
  >
    <slot />
  </div>
</template>
