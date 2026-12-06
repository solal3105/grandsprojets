<script setup>
import { computed } from 'vue'
import { PALETTE } from '../lib/carte.js'
import { geometrieDesBarres } from '../lib/graphique.js'
import { nombre } from '@/lib/nombres.js'

/* Le graphique d'une réponse, en barres horizontales : une barre par lieu,
 * année ou catégorie, dans l'ordre donné, la valeur au bout. L'axe part de
 * zéro, vers la gauche pour une valeur négative (lib/graphique.js). Les barres
 * mises en avant sont à l'encre, les autres en gris ; une référence (la
 * commune, le territoire) passe en trait pointillé ; plusieurs séries
 * s'empilent, avec leur légende. */
const props = defineProps({
  graphique: { type: Object, required: true }, // { titre, unite, barres, series?, reference? }
})

const g = computed(() => props.graphique)
const geo = computed(() => geometrieDesBarres(g.value))
const pct = (f) => `${(100 * f).toFixed(2)}%`
const accent = computed(() => g.value.barres.some((b) => b.accent))
const unite = computed(() => (g.value.unite && g.value.unite.length <= 6 ? (g.value.unite === '%' ? ' %' : ` ${g.value.unite}`) : ''))
const ecrire = (v) => `${nombre(v, Number.isInteger(v) ? 0 : Math.abs(v) < 10 ? 2 : 1)}${unite.value}`
// L'unité longue (« accidents par km ») passe dans le titre, sauf si le titre la dit déjà.
const titre = computed(() => {
  const t = g.value.titre || '', u = g.value.unite
  const dite = !u || unite.value || String(u).toLowerCase().split(/\s+/).every((w) => t.toLowerCase().includes(w))
  return [t, dite ? '' : `en ${u}`].filter(Boolean).join(', ')
})
const serie = (i) => PALETTE[i % PALETTE.length]
</script>

<template>
  <figure class="flex flex-col gap-2.5 rounded-3xl bg-card px-4 py-3.5 ring-1 ring-foreground/8" data-graphique>
    <figcaption v-if="titre" class="text-sm font-medium">{{ titre }}</figcaption>
    <div v-for="(b, i) in g.barres" :key="i" class="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto]">
      <span class="truncate" :title="b.libelle">{{ b.libelle }}</span>
      <span class="relative h-2.5 overflow-hidden rounded-full bg-muted">
        <span v-if="geo.negatif" class="absolute inset-y-0 w-px bg-foreground/40" :style="{ left: pct(geo.zero) }" aria-hidden="true" />
        <span class="absolute inset-y-0 overflow-hidden rounded-full" :style="{ left: pct(geo.barres[i].debut), width: pct(geo.barres[i].largeur) }">
          <template v-if="b.valeurs">
            <span v-for="(v, j) in b.valeurs" :key="j" class="absolute inset-y-0" :style="{ left: pct(geo.barres[i].segments[j].debut), width: pct(geo.barres[i].segments[j].largeur), background: serie(j) }" :title="`${g.series?.[j] || ''} : ${ecrire(v)}`" />
          </template>
          <span v-else :class="['absolute inset-0', !accent || b.accent ? 'bg-foreground' : 'bg-muted-foreground/35']" />
        </span>
        <span v-if="geo.reference != null" class="absolute inset-y-[-2px] border-l-2 border-dashed border-foreground/60" :style="{ left: pct(geo.reference) }" aria-hidden="true" />
      </span>
      <span class="text-right text-xs font-medium text-muted-foreground tabular-nums">{{ ecrire(geo.barres[i].total) }}</span>
    </div>
    <div v-if="g.series?.length || g.reference" class="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
      <span v-for="(s, j) in g.series || []" :key="s" class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full" :style="{ background: serie(j) }" />{{ s }}</span>
      <span v-if="g.reference" class="inline-flex items-center gap-1.5"><span class="h-3 border-l-2 border-dashed border-foreground/60" />{{ g.reference.libelle }} : {{ ecrire(g.reference.valeur) }}</span>
    </div>
  </figure>
</template>
