<script setup>
/* Un état (le statut d'un signalement, l'avancement d'un chantier) : son
 * libellé précédé d'un point à sa couleur, sur une pastille sobre. La couleur
 * est une donnée de l'espace, déjà nettoyée à la lecture. */
defineProps({
  libelle: { type: String, required: true },
  couleur: { type: String, default: 'currentColor' },
})
</script>

<template>
  <span class="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border bg-background/60 px-2.5 text-xs font-medium whitespace-nowrap">
    <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: couleur }" aria-hidden="true" />
    {{ libelle }}
  </span>
</template>
