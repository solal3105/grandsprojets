<script setup>
import { computed, ref, watch } from 'vue'
import { couleurCategorie, iconeCategorie } from '@/lib/categories.js'
import { cn } from '@/lib/utils.js'

/* L'image d'un projet : sa couverture, ou à défaut l'icône de sa catégorie
 * sur un fond de sa couleur, comme son repère sur la carte. Une couverture
 * introuvable laisse la place au repère. */
const props = defineProps({
  image: { type: String, default: '' },
  categorie: { type: Object, default: null },
  class: { type: null, default: undefined },
  grande: { type: Boolean, default: false },
})
const lisible = ref(true)
watch(() => props.image, () => { lisible.value = true })
const couleur = computed(() => couleurCategorie(props.categorie, ''))
</script>

<template>
  <div :class="cn('relative shrink-0 overflow-hidden bg-muted', props.class)">
    <img v-if="image && lisible" :src="image" alt="" loading="lazy" class="size-full object-cover" @error="lisible = false">
    <div
      v-else
      class="flex size-full items-center justify-center text-muted-foreground"
      :style="couleur ? { color: couleur, background: `color-mix(in oklab, ${couleur} 12%, transparent)` } : null"
      title="Pas d'image de couverture"
    >
      <i :class="[iconeCategorie(categorie), grande ? 'text-3xl' : 'text-base']" aria-hidden="true" />
    </div>
  </div>
</template>
