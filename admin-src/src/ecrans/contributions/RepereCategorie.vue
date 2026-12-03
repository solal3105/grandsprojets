<script setup>
import { couleurCategorie, nomCategorie } from '@/lib/categories.js'

/* La catégorie d'un projet, dite comme sur la carte : une pastille de sa
 * couleur et son nom. `nom` sert quand la catégorie n'existe plus. */
defineProps({
  categorie: { type: Object, default: null },
  nom: { type: String, default: '' },
})
</script>

<template>
  <span class="inline-flex items-center gap-1.5">
    <span class="size-2 shrink-0 rounded-full bg-muted-foreground" :style="couleurCategorie(categorie) ? { background: couleurCategorie(categorie) } : null" />
    {{ nomCategorie(categorie || nom) }}
  </span>
</template>
