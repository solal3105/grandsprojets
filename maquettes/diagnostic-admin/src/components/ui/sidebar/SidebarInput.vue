<script setup>
import { cn } from "cn";
import { Input } from '@/components/ui/input';

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});
</script>

<template>
  <Input
    data-slot="sidebar-input"
    data-sidebar="input"
    :class="cn('bg-input/50 h-8 w-full shadow-none', props.class)"
  >
    <slot />
  </Input>
</template>
