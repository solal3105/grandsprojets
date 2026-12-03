<script setup>
// Inspira UI (NumberTicker), deux retouches maison : cn de l'administration, nombres à la française
import { cn } from "@/lib/utils.js";
import {
  TransitionPresets,
  useElementVisibility,
  useTransition,
} from "@vueuse/core";
import { computed, ref, watch } from "vue";

const props = defineProps({
  value: { type: Number, required: false, default: 0 },
  direction: { type: String, required: false, default: "up" },
  duration: { type: Number, required: false, default: 1e3 },
  delay: { type: Number, required: false, default: 0 },
  decimalPlaces: { type: Number, required: false, default: 0 },
  class: { type: String, required: false },
  transition: { type: null, required: false, default: "easeOutCubic" },
});

const spanRef = ref();

const transitionValue = ref(props.direction === "down" ? props.value : 0);

const transitionOutput = useTransition(transitionValue, {
  delay: props.delay,
  duration: props.duration,
  transition: TransitionPresets[props.transition],
});

const output = computed(() => {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: props.decimalPlaces,
    maximumFractionDigits: props.decimalPlaces,
  }).format(Number(transitionOutput.value.toFixed(props.decimalPlaces)));
});

const isInView = useElementVisibility(spanRef, { threshold: 0 });

const hasBeenInView = ref(false);

const stopIsInViewWatcher = watch(
  isInView,
  (isVisible) => {
    if (isVisible && !hasBeenInView.value) {
      hasBeenInView.value = true;
      transitionValue.value = props.direction === "down" ? 0 : props.value;
      stopIsInViewWatcher();
    }
  },
  { immediate: true },
);

watch(
  () => props.value,
  (newVal) => {
    if (hasBeenInView.value) {
      transitionValue.value = props.direction === "down" ? 0 : newVal;
    }
  },
);
</script>

<template>
  <span
    ref="spanRef"
    :class="
      cn(
        `inline-block tabular-nums`,
        props.class,
      )
    "
  >
    {{ output }}
  </span>
</template>
