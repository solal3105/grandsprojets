<template>
  <img
    :src="logoSrc"
    :width="width"
    :height="height"
    :alt="alt"
    class="block"
  />
</template>

<script setup>
import { computed } from 'vue'

/* Le logo d'Open Projets. `symbole` est le symbole seul, aux couleurs de la
 * marque sur les deux thèmes, celui des écrans du stand (le même que sur
 * l'écran des communes). Posé à côté du nom écrit, il prend `alt=""`. */
const props = defineProps({
  width: { type: [Number, String], default: 119 },
  height: { type: [Number, String], default: 46 },
  variant: { type: String, default: 'full' },
  alt: { type: String, default: 'Open Projets' },
})

const base = import.meta.env.BASE_URL

const logoSrc = computed(() => {
  switch (props.variant) {
    case 'white': return `${base}img/logos/square_white.png`
    case 'min': return `${base}img/logos/square_color.png`
    case 'symbole': return `${base}img/logo-min-new.svg`
    case 'full':
    default: return `${base}img/logos/classic_color.png`
  }
})
</script>
