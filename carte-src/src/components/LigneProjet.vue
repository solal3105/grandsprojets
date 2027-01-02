<script setup>
import { useId } from 'vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'

/* Un projet dans la liste d'une ville, en lien vers sa fiche : sa couverture
 * (sinon l'icône de sa catégorie), son nom, sa catégorie et son résumé. Le nom
 * est un titre : la page se parcourt de projet en projet au lecteur d'écran,
 * et Google y lit ce qu'elle recense. La ligne se nomme par le projet seul :
 * la liste des liens d'un lecteur d'écran se parcourt par les noms, et la
 * catégorie et le résumé se lisent ensuite, comme sa description. */
const id = useId()
defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  // La couleur des projets d'une catégorie que l'espace n'a pas réglée
  repli: { type: String, default: '' },
  href: { type: String, required: true },
})
</script>

<template>
  <a
    :href="href"
    :aria-labelledby="`${id}-nom`"
    :aria-describedby="`${id}-plus`"
    class="group flex w-full items-start gap-3.5 rounded-2xl p-2 text-left transition-colors hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground sm:gap-4 sm:p-2.5"
  >
    <div class="relative h-[4.5rem] w-24 shrink-0 overflow-hidden rounded-2xl bg-muted">
      <Photo
        v-if="projet.couverture"
        :src="projet.couverture"
        format="petite"
        loading="lazy"
        class="size-full object-cover transition-transform duration-500 ease-sortie group-hover:scale-[1.06]"
      />
      <IconeDonnee v-else :icone="categorie?.icone" :couleur="categorie?.couleur" class="size-full rounded-none text-lg" />
    </div>
    <div class="min-w-0 flex-1 pt-0.5">
      <h2 :id="`${id}-nom`" class="line-clamp-2 text-base leading-snug font-medium">{{ projet.nom }}</h2>
      <div :id="`${id}-plus`">
        <p class="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: categorie?.couleur || repli }" aria-hidden="true" />
          <span class="truncate">{{ categorie?.nom || projet.categorie }}</span>
        </p>
        <p v-if="projet.resume || projet.description" class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {{ projet.resume || projet.description }}
        </p>
      </div>
    </div>
  </a>
</template>
