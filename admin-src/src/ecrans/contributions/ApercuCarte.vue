<script setup>
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'

/* Le projet tel qu'il paraît quand on l'ouvre sur la carte publique : son
 * image (ou le repère de sa catégorie), sa catégorie, son nom et le début de
 * sa description. `nomCategorie` sert quand la catégorie n'existe plus. */
defineProps({
  image: { type: String, default: '' },
  categorie: { type: Object, default: null },
  nomCategorie: { type: String, default: '' },
  nom: { type: String, default: '' },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="overflow-hidden rounded-3xl bg-card shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10">
    <VignetteProjet :image="image" :categorie="categorie" grande class="aspect-[16/9] w-full" />
    <div class="p-4">
      <RepereCategorie v-if="categorie || nomCategorie" :categorie="categorie" :nom="nomCategorie" class="text-xs font-medium text-muted-foreground" />
      <p v-else class="text-xs text-muted-foreground">Sans catégorie</p>
      <p :class="['mt-1.5 line-clamp-2 font-medium', nom.trim() ? '' : 'text-muted-foreground']">{{ nom.trim() || 'Sans nom' }}</p>
      <p v-if="description.trim()" class="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{{ description }}</p>
    </div>
  </div>
</template>
