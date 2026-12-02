<script setup>
import { HugeiconsIcon } from '@hugeicons/vue';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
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
  <li
    data-slot="breadcrumb-separator"
    role="presentation"
    aria-hidden="true"
    :class="cn('[&>svg]:size-3.5', props.class)"
  >
    <slot>
      <HugeiconsIcon :icon="ArrowRight01Icon" class="cn-rtl-flip" />
    </slot>
  </li>
</template>
