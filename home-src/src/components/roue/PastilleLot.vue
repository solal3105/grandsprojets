<script setup>
/* Le picto d'un lot de la roue, au trait blanc sur un disque de sa couleur :
 * grand pour le lot gagné, `petite` dans les listes. Couleur et tracé sont
 * ceux du lot (data/roue.js). */
defineProps({
  lot: { type: Object, required: true },
  petite: { type: Boolean, default: false },
})
</script>

<template>
  <span
    class="pastille inline-grid shrink-0 place-items-center rounded-full"
    :class="petite ? 'size-9' : 'size-18'"
    :style="{ backgroundColor: lot.teinte }"
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" class="size-[55%]"><path :d="lot.picto.join(' ')" /></svg>
  </span>
</template>

<style scoped>
.pastille {
  box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.35);
}
.pastille svg {
  fill: none;
  stroke: #fff;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
