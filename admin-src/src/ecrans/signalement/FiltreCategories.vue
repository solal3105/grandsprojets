<script setup>
import { inject } from 'vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { couleurCategorieSignalement } from './referentiel.js'

/* Les catégories en pastilles, chacune avec sa couleur (celle de ses points
 * sur la carte) et son nombre de signalements : on en allume une ou
 * plusieurs pour ne voir qu'elles, dans la liste comme sur la carte. Aucune
 * allumée : toutes sont montrées. */
const choisies = defineModel({ type: Array, default: () => [] })
defineProps({ nombres: { type: Object, default: () => ({}) } })
const referentiel = inject('referentiel')
</script>

<template>
  <div class="no-scrollbar -mx-1 overflow-x-auto px-1 py-0.5 lg:overflow-visible">
    <ToggleGroup id="pt-categories" v-model="choisies" type="multiple" variant="outline" size="sm" :spacing="2" aria-label="Ne montrer que certaines catégories" class="flex-nowrap lg:flex-wrap">
      <ToggleGroupItem
        v-for="c in referentiel.categories"
        :key="c.category_key"
        :value="c.category_key"
        :data-categorie="c.category_key"
        class="gap-2 bg-card data-[state=on]:border-foreground/25 data-[state=on]:bg-foreground/[0.06]"
      >
        <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: couleurCategorieSignalement(referentiel, c.category_key) }" aria-hidden="true" />
        {{ c.label }}
        <span class="text-xs text-muted-foreground tabular-nums">{{ nombres[c.category_key] || 0 }}</span>
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>
