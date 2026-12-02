<script setup>
import { computed } from 'vue'
import BoutonSite from '@/components/ui/Bouton.vue'

/* Le bouton du site vitrine, tel quel, avec le thème sombre dont la console a
 * besoin et une taille compacte pour les lignes de liste. */
const props = defineProps({
  to: { type: [String, Object], default: null },
  variante: { type: String, default: 'plein' },
  taille: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  class: { type: String, default: '' },
})
const sombre = {
  plein: 'dark:bg-white dark:text-ink dark:hover:bg-white/90',
  contour: 'dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]',
  fantome: 'dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white',
}
const compact = 'h-8 px-3.5 text-[13px]'
const classes = computed(() => [sombre[props.variante] || '', props.taille === 'xs' ? compact : '', props.class].join(' '))
</script>

<template>
  <BoutonSite :to="to" :variante="variante" :taille="taille === 'xs' ? 'sm' : taille" :type="type" :class="classes">
    <slot />
  </BoutonSite>
</template>
