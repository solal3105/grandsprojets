<script setup>
// Adapté d'Inspira UI, Marquee (MIT). Le contenu défile en boucle ; il est
// répété pour qu'aucun vide n'apparaisse, et seule la première copie est lue
// par les lecteurs d'écran.
defineProps({
  reverse: { type: Boolean, default: false },
  pauseOnHover: { type: Boolean, default: true },
  repeat: { type: Number, default: 3 },
  duration: { type: String, default: '60s' },
  gap: { type: String, default: '0.75rem' },
})
</script>

<template>
  <div class="marquee group flex overflow-hidden" :style="{ '--duration': duration, '--gap': gap }">
    <div
      v-for="i in repeat" :key="i"
      class="marquee-piste flex shrink-0 flex-row items-center"
      :class="{ 'group-hover:[animation-play-state:paused]': pauseOnHover }"
      :style="{ animationDirection: reverse ? 'reverse' : 'normal' }"
      :aria-hidden="i > 1 ? 'true' : undefined"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.marquee { gap: var(--gap); }
.marquee-piste {
  gap: var(--gap);
  animation: marquee var(--duration) linear infinite;
}
@keyframes marquee {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100% - var(--gap))); }
}
@media (prefers-reduced-motion: reduce) {
  .marquee-piste { animation: none; }
}
</style>
