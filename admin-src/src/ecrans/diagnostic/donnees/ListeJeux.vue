<script setup>
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import CarteListe from '@/components/CarteListe.vue'
import { accord, nombre } from '@/lib/nombres.js'

/* Les jeux de données que lit l'assistant, rangés par thème (jeuxParTheme
 * de lib/territoire.js) : pour chacun, son nom, qui le produit, sa période et
 * combien d'éléments il compte sur le territoire. */
defineProps({
  groupes: { type: Array, required: true },
  chargement: { type: Boolean, default: false },
})
</script>

<template>
  <div class="flex flex-col gap-6" data-jeux>
    <CarteListe v-if="chargement" chargement :lignes="4" />
    <section v-for="g in groupes" v-else :key="g.theme" class="flex flex-col gap-2" :data-theme-jeux="g.theme">
      <h4 class="flex items-baseline gap-2 px-1 text-sm font-medium">
        {{ g.theme }}<span class="text-xs font-normal text-muted-foreground tabular-nums">{{ nombre(g.jeux.length) }}</span>
      </h4>
      <CarteListe :etiquette="g.theme">
        <Item v-for="j in g.jeux" :key="j.cle" role="listitem" :data-jeu="j.cle">
          <ItemContent class="min-w-0">
            <ItemTitle class="font-sans text-pretty">{{ j.nom }}</ItemTitle>
            <ItemDescription v-if="j.producteur || j.periode" class="text-[0.8rem] text-pretty">{{ [j.producteur, j.periode].filter(Boolean).join(', ') }}</ItemDescription>
          </ItemContent>
          <ItemActions class="shrink-0 text-right text-sm tabular-nums">
            <span v-if="j.n" class="whitespace-nowrap"><span class="font-medium">{{ nombre(j.n) }}</span> <span class="text-muted-foreground">{{ accord(j.n, 'élément', 'éléments') }}</span></span>
            <span v-else class="text-muted-foreground">Lu à la demande</span>
          </ItemActions>
        </Item>
      </CarteListe>
    </section>
  </div>
</template>
