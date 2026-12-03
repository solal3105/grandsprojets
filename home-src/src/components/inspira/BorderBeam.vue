<script setup>
// Adapté d'Inspira UI, Border Beam (MIT). Un trait de lumière fait le tour du
// cadre parent, qui doit être en position relative et porter son arrondi.
import { computed } from 'vue'

const props = defineProps({
  size: { type: Number, default: 220 },
  duration: { type: Number, default: 12 },
  borderWidth: { type: Number, default: 1.5 },
  anchor: { type: Number, default: 90 },
  colorFrom: { type: String, default: '#FF0037' },
  colorTo: { type: String, default: '#7546CC' },
  delay: { type: Number, default: 0 },
})

const vars = computed(() => ({
  '--size': props.size,
  '--duration': `${props.duration}s`,
  '--anchor': props.anchor,
  '--border-width': props.borderWidth,
  '--color-from': props.colorFrom,
  '--color-to': props.colorTo,
  '--delay': `-${props.delay}s`,
}))
</script>

<template>
  <div class="border-beam" :style="vars" aria-hidden="true" />
</template>

<style scoped>
.border-beam {
  pointer-events: none;
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: calc(var(--border-width) * 1px) solid transparent;
  -webkit-mask: linear-gradient(transparent, transparent), linear-gradient(#fff, #fff);
  mask: linear-gradient(transparent, transparent), linear-gradient(#fff, #fff);
  -webkit-mask-clip: padding-box, border-box;
  mask-clip: padding-box, border-box;
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
.border-beam::after {
  content: '';
  position: absolute;
  aspect-ratio: 1;
  width: calc(var(--size) * 1px);
  background: linear-gradient(to left, var(--color-from), var(--color-to), transparent);
  offset-anchor: calc(var(--anchor) * 1%) 50%;
  offset-path: rect(0 auto auto 0 round calc(var(--size) * 1px));
  animation: border-beam var(--duration) infinite linear;
  animation-delay: var(--delay);
}
@keyframes border-beam {
  to { offset-distance: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .border-beam { display: none; }
}
</style>
