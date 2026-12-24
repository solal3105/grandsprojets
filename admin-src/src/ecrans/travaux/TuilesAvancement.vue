<script setup>
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { NumberTicker } from '@/components/ui/number-ticker'

/* Les chiffres de la liste, qui sont aussi ses filtres : combien de chantiers
 * en tout, à valider, en cours, à venir, terminés, chacun avec une phrase
 * sur ce qui arrive (« 2 finissent cette semaine »). Une tuile choisie filtre
 * la liste, la carte et la frise ; on revient à tous par la première. Les
 * tuiles passent à la ligne quand la largeur manque (téléphone, zoom fort) et
 * leurs phrases aussi : aucune n'est coupée ni rangée hors de l'écran. */
const modele = defineModel({ type: String, required: true })
defineProps({ options: { type: Array, required: true } })
</script>

<template>
  <ToggleGroup
    type="single"
    :spacing="3"
    :model-value="modele"
    aria-label="Filtrer les chantiers par avancement"
    class="grid w-full grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2.5 sm:gap-3"
    @update:model-value="(v) => { if (v) modele = v }"
  >
    <ToggleGroupItem
      v-for="o in options"
      :key="o.valeur"
      :value="o.valeur"
      v-bind="o.attrs"
      class="group/tuile h-auto! min-w-0 flex-col items-start justify-between gap-3 rounded-3xl bg-card px-4 py-3.5 text-left whitespace-normal shadow-sm ring-1 ring-foreground/5 transition-[box-shadow,background-color] hover:bg-card hover:ring-foreground/15 data-[state=on]:bg-card data-[state=on]:ring-2 data-[state=on]:ring-foreground/80 dark:ring-foreground/10 dark:data-[state=on]:ring-foreground/70"
    >
      <span class="flex w-full items-center gap-2 text-sm font-medium text-muted-foreground group-data-[state=on]/tuile:text-foreground">
        <span v-if="o.trait" class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: o.trait }" aria-hidden="true" />
        <span class="min-w-0 text-pretty">{{ o.libelle }}</span>
      </span>
      <span class="flex w-full flex-col gap-0.5">
        <span class="text-[1.75rem] leading-none font-semibold tracking-tight text-foreground">
          <NumberTicker :value="o.compte" :duration="700" />
        </span>
        <span class="min-h-4 text-xs font-normal text-pretty text-muted-foreground">{{ o.detail }}</span>
      </span>
    </ToggleGroupItem>
  </ToggleGroup>
</template>
