<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { LayoutLeftIcon } from '@hugeicons/core-free-icons'
import { cn } from "cn";
import { Button } from '@/components/ui/button';
import { useSidebar } from "./utils";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const { toggleSidebar } = useSidebar();
</script>

<template>
  <Button
    data-sidebar="trigger"
    data-slot="sidebar-trigger"
    variant="ghost"
    size="icon-sm"
    :class="cn('', props.class)"
    @click="toggleSidebar"
  >
    <HugeiconsIcon :icon="LayoutLeftIcon" :stroke-width="2" />
    <span class="sr-only">Ouvrir ou fermer le menu</span>
  </Button>
</template>
