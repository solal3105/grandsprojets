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
    data-slot="item-actions"
    :class="cn('gap-2 flex items-center', props.class)"
  >
    <slot />
  </div>
</template>
