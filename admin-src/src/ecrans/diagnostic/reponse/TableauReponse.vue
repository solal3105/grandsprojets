<script setup>
import { computed, ref } from 'vue'
import { ChartBarLineIcon, Copy01Icon, TableIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import Icone from '@/components/Icone.vue'
import { RANG } from '../lib/carte.js'
import { tableauCsv, valeur } from '../lib/texte.js'
import MorceauxTexte from './MorceauxTexte.vue'

/* Un tableau de la réponse : ses colonnes chiffrées à droite, son rang en
 * pastilles numérotées comme sur la carte. Il se copie pour un tableur, et
 * quand une colonne est chiffrée il se lit aussi en barres. */
const props = defineProps({
  tableau: { type: Object, required: true }, // bloc de texte.js
  couleur: { type: Function, required: true },
  echange: { type: Object, required: true },
})

const vue = ref('tableau')
const copie = ref(false)
const brut = computed(() => props.tableau.brut)
// Les barres : le nom (première colonne non chiffrée) et la dernière colonne chiffrée.
const colonneNom = computed(() => Math.max(0, props.tableau.numeriques.findIndex((n, j) => !n && !props.tableau.rangs[j])))
const colonneValeur = computed(() => props.tableau.numeriques.lastIndexOf(true))
const barres = computed(() => (colonneValeur.value < 0 || brut.value.rangees.length < 2 ? [] : brut.value.rangees.map((r) => ({ nom: r[colonneNom.value], texte: r[colonneValeur.value], v: valeur(r[colonneValeur.value]) ?? 0 }))))
const maximum = computed(() => Math.max(...barres.value.map((b) => b.v), 1))

async function copier() {
  await navigator.clipboard?.writeText(tableauCsv(props.tableau)).catch(() => {})
  copie.value = true
  setTimeout(() => { copie.value = false }, 1600)
}
</script>

<template>
  <figure class="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/8" data-tableau>
    <figcaption class="flex items-center justify-between gap-2 border-b px-2 py-1.5">
      <ToggleGroup v-if="barres.length" v-model="vue" type="single" size="sm" aria-label="Lecture du tableau">
        <ToggleGroupItem value="tableau" aria-label="Lire en tableau"><Icone :icone="TableIcon" /></ToggleGroupItem>
        <ToggleGroupItem value="barres" aria-label="Lire en barres"><Icone :icone="ChartBarLineIcon" /></ToggleGroupItem>
      </ToggleGroup>
      <span v-else />
      <Button size="xs" variant="ghost" @click="copier">
        <Icone :icone="copie ? Tick02Icon : Copy01Icon" data-icon="inline-start" />{{ copie ? 'Copié' : 'Copier pour un tableur' }}
      </Button>
    </figcaption>

    <Table v-if="vue === 'tableau' || !barres.length">
      <TableHeader v-if="tableau.entetes">
        <TableRow class="hover:bg-transparent">
          <TableHead v-for="(e, j) in tableau.entetes" :key="j" :class="['h-9 px-4 text-xs whitespace-normal', tableau.numeriques[j] && 'text-right']">
            <MorceauxTexte :morceaux="e" :couleur="couleur" :echange="echange" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="(r, i) in tableau.rangees" :key="i">
          <TableCell v-for="(c, j) in r" :key="j" :class="['px-4 py-2 whitespace-normal', tableau.numeriques[j] && 'text-right tabular-nums']">
            <span v-if="tableau.rangs[j]" class="inline-grid size-6 place-items-center rounded-full text-xs font-semibold text-white" :style="{ background: RANG }">{{ brut.rangees[i][j] }}</span>
            <MorceauxTexte v-else :morceaux="c" :couleur="couleur" :echange="echange" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <ol v-else class="flex flex-col gap-2 px-4 py-3.5" :aria-label="brut.entetes?.join(', ') || 'Valeurs du tableau'">
      <li v-for="(b, i) in barres" :key="i" class="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
        <span class="truncate" :title="b.nom">{{ b.nom }}</span>
        <span class="h-2 overflow-hidden rounded-full bg-muted">
          <span class="block h-full origin-left rounded-full bg-foreground transition-transform duration-700 ease-out" :style="{ transform: `scaleX(${b.v / maximum})` }" />
        </span>
        <span class="text-right text-xs font-medium text-muted-foreground tabular-nums">{{ b.texte }}</span>
      </li>
    </ol>
  </figure>
</template>
