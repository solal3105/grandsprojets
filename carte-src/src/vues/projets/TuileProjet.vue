<script setup>
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'

/* Un projet en tuile dans le panneau : sa couverture (sinon l'icône de sa
 * catégorie sur sa teinte), son nom et sa catégorie. La tuile ouvre le projet
 * sur place. */
defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  // La couleur des projets d'une catégorie que l'espace n'a pas réglée
  repli: { type: String, default: '' },
  // Seule dans la liste, la tuile prend toute la largeur, en couverture panoramique
  large: { type: Boolean, default: false },
})
</script>

<template>
  <button
    type="button"
    class="group flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-background/60 text-left ring-1 ring-foreground/[0.07] transition-[box-shadow,background-color] duration-300 outline-none hover:bg-background hover:ring-foreground/15 hover:shadow-[0_8px_24px_-12px_rgb(0_0_0/0.25)] focus-visible:ring-3 focus-visible:ring-ring/30 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
  >
    <span class="relative block w-full overflow-hidden bg-muted" :class="large ? 'aspect-[16/9]' : 'aspect-[4/3]'">
      <Photo
        v-if="projet.couverture"
        :src="projet.couverture"
        :format="large ? 'grande' : 'petite'"
        loading="lazy"
        class="size-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.05]"
      />
      <IconeDonnee v-else :icone="categorie?.icone" :couleur="categorie?.couleur || repli" class="size-full rounded-none text-2xl" />
    </span>
    <span class="flex flex-1 flex-col gap-1.5 p-3">
      <span class="line-clamp-3 text-[0.875rem] leading-snug font-medium">{{ projet.nom }}</span>
      <span class="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: categorie?.couleur || repli }" aria-hidden="true" />
        <span class="truncate">{{ categorie?.nom || projet.categorie }}</span>
      </span>
    </span>
  </button>
</template>
