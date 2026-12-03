<script setup>
import { computed } from 'vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { couleurCategorie, iconeCategorie, nomCategorie } from '@/lib/categories.js'

/* Les catégories de l'espace en pastilles, chacune avec son icône, sa couleur
 * et le nombre de projets qu'elle compte dans l'onglet ouvert : un clic
 * filtre la liste et la carte, un second clic sur la même revient à toutes.
 * Une catégorie sans projet dans l'onglet reste visible, en retrait. */
const modele = defineModel({ type: String, default: '' })
const props = defineProps({
  categories: { type: Array, required: true },
  // { [categorie]: nombre } ; absent tant que la base n'a pas répondu
  comptes: { type: Object, default: null },
  total: { type: Number, default: null },
})
const TOUTES = '__toutes'
const valeur = computed({
  get: () => modele.value || TOUTES,
  set: (v) => { modele.value = !v || v === TOUTES ? '' : v },
})
const nombre = (c) => props.comptes?.[c.category]
</script>

<template>
  <div class="no-scrollbar -mx-1 overflow-x-auto px-1 py-0.5">
    <ToggleGroup id="contrib-filter-cat" v-model="valeur" type="single" variant="outline" size="sm" :spacing="1.5" aria-label="Filtrer par catégorie">
      <ToggleGroupItem :value="TOUTES" class="h-9 rounded-full px-3.5 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background">
        Toutes
        <span v-if="total != null" class="tabular-nums opacity-60">{{ total }}</span>
      </ToggleGroupItem>
      <ToggleGroupItem
        v-for="c in categories"
        :key="c.category"
        :value="c.category"
        :data-categorie="c.category"
        :class="['h-9 gap-2 rounded-full pr-3.5 pl-1.5 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background', nombre(c) === 0 ? 'text-muted-foreground' : '']"
      >
        <span
          class="flex size-6 items-center justify-center rounded-full text-[11px] text-white"
          :style="{ background: couleurCategorie(c, '#52525B') }"
          aria-hidden="true"
        ><i :class="iconeCategorie(c)" /></span>
        {{ nomCategorie(c) }}
        <span v-if="nombre(c) != null" class="tabular-nums opacity-60">{{ nombre(c) }}</span>
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>
