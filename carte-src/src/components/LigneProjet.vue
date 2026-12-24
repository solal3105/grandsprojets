<script setup>
import { useId } from 'vue'
import IconeDonnee from '@/components/IconeDonnee.vue'

/* Un projet dans une liste : sa couverture (sinon l'icône de sa catégorie),
 * son nom et sa catégorie, et, en version détaillée, son résumé. Un lien quand
 * la ligne mène à la fiche, un bouton quand elle ouvre le projet sur place.
 * La ligne se nomme par le projet seul : la liste des liens d'un lecteur
 * d'écran se parcourt par les noms, et la catégorie et le résumé se lisent
 * ensuite, comme sa description. */
const id = useId()
defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  // La couleur des projets d'une catégorie que l'espace n'a pas réglée
  repli: { type: String, default: '' },
  href: { type: String, default: '' },
  detaille: { type: Boolean, default: false },
})
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href || undefined"
    :type="href ? undefined : 'button'"
    :aria-labelledby="`${id}-nom`"
    :aria-describedby="`${id}-plus`"
    class="group flex w-full gap-3.5 rounded-2xl p-2 text-left transition-colors hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
    :class="detaille ? 'items-start sm:gap-4 sm:p-2.5' : 'items-center'"
  >
    <span class="relative shrink-0 overflow-hidden bg-muted" :class="detaille ? 'h-[4.5rem] w-24 rounded-2xl' : 'size-16 rounded-[14px]'">
      <img
        v-if="projet.couverture"
        :src="projet.couverture"
        alt=""
        loading="lazy"
        decoding="async"
        class="size-full object-cover transition-transform duration-500 ease-sortie group-hover:scale-[1.06]"
      />
      <IconeDonnee v-else :icone="categorie?.icone" :couleur="categorie?.couleur" class="size-full rounded-none text-lg" />
    </span>
    <span class="min-w-0 flex-1" :class="detaille && 'pt-0.5'">
      <span :id="`${id}-nom`" class="line-clamp-2 leading-snug font-medium" :class="detaille ? 'text-base' : 'text-[0.9375rem]'">{{ projet.nom }}</span>
      <span :id="`${id}-plus`" class="block">
        <span class="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: categorie?.couleur || repli }" aria-hidden="true" />
          <span class="truncate">{{ categorie?.nom || projet.categorie }}</span>
        </span>
        <span v-if="detaille && (projet.resume || projet.description)" class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {{ projet.resume || projet.description }}
        </span>
      </span>
    </span>
  </component>
</template>
