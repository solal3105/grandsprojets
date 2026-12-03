<script setup>
import { computed } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'

/* Une carte d'un ancien dossier : l'image enregistrée avec lui, et ses
 * observations situées par-dessus. `src` vaut null tant que l'image se
 * charge, une chaîne vide si elle n'a pas pu l'être. */
const props = defineProps({
  carte: { type: Object, required: true },
  src: { type: String, default: null },
  titre: { type: String, required: true },
})
const rayon = computed(() => Math.max(5, props.carte.largeur / 160))
</script>

<template>
  <figure class="flex flex-col gap-1.5">
    <div class="overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/8" :style="{ aspectRatio: `${carte.largeur} / ${carte.hauteur}` }">
      <svg v-if="src" :viewBox="`0 0 ${carte.largeur} ${carte.hauteur}`" role="img" :aria-label="titre" class="block size-full">
        <image :href="src" :width="carte.largeur" :height="carte.hauteur" />
        <circle v-for="([x, y], i) in carte.points" :key="i" :cx="x" :cy="y" :r="rayon" class="fill-neutral-900 stroke-white" :stroke-width="rayon / 2.5" />
      </svg>
      <p v-else-if="src === ''" class="grid size-full place-items-center p-4 text-center text-sm text-pretty text-muted-foreground">Cette carte n'a pas pu être chargée.</p>
      <Skeleton v-else class="size-full rounded-none" />
    </div>
    <figcaption class="text-xs text-pretty text-muted-foreground">
      {{ carte.points.length ? `${carte.points.length > 1 ? `Les ${carte.points.length} observations situées` : 'L\'observation située'} dans le périmètre. ` : '' }}{{ carte.credit }}.
    </figcaption>
  </figure>
</template>
