<script setup>
import { cn } from '@/lib/utils.js'

/* L'icône qu'un espace a choisie pour une donnée (catégorie, chantier,
 * module), sur une tuile teintée de sa couleur. Exception mesurée au jeu
 * Hugeicons : ces icônes sont des données de l'espace, en classes Font
 * Awesome déjà nettoyées à la lecture. `plein` pose l'icône en blanc sur la
 * couleur, comme les repères de la carte. */
const props = defineProps({
  icone: { type: String, default: '' },
  couleur: { type: String, default: '' },
  plein: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
</script>

<template>
  <span
    :class="cn('flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-[0.95rem] text-foreground/70', props.class)"
    :style="couleur ? (plein
      ? { color: '#fff', backgroundColor: couleur }
      : { color: couleur, backgroundColor: `color-mix(in oklab, ${couleur} 13%, transparent)` }) : null"
    aria-hidden="true"
  >
    <i :class="icone || 'fa-solid fa-circle'" />
  </span>
</template>
