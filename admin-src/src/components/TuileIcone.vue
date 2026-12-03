<script setup>
import { computed } from 'vue'
import { cn } from '@/lib/utils.js'
import { couleurDonnee, iconeDonnee } from '@/lib/presentation.js'

/* L'icône qu'un espace a choisie pour une donnée (catégorie, chantier,
 * module), sur une tuile teintée de sa couleur, comme sur la carte publique.
 * Exception mesurée au jeu d'icônes Hugeicons : ces icônes sont des données
 * de l'espace, enregistrées en classes Font Awesome. */
const props = defineProps({
  icone: { type: String, default: '' },
  couleur: { type: String, default: '' },
  repli: { type: String, default: 'fa-solid fa-circle' },
  class: { type: null, default: undefined },
})
const teinte = computed(() => couleurDonnee(props.couleur))
</script>

<template>
  <span
    :class="cn('flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-[0.95rem] text-foreground/70', props.class)"
    :style="teinte ? { color: teinte, backgroundColor: `color-mix(in oklab, ${teinte} 12%, transparent)` } : null"
    aria-hidden="true"
  >
    <i :class="iconeDonnee(icone, repli)" />
  </span>
</template>
