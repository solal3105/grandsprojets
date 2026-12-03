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
    data-slot="sheet-header"
    :class="cn('gap-1.5 p-6 flex flex-col', props.class)"
  >
    <slot />
  </div>
</template>
