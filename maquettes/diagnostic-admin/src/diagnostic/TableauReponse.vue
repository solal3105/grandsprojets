<script setup>
import { computed, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChartBarLineIcon, Copy01Icon, Tick02Icon, TableIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { tableauCsv, valeur } from '@/lib/reponse.js'

/* Un tableau de la réponse. Il se copie pour un tableur, et quand sa dernière
 * colonne est chiffrée il se lit aussi en barres. */
const props = defineProps({
  tableau: { type: Object, required: true }, // { entetes, alignes, rangees }
})

const vue = ref('tableau')
const copie = ref(false)

const valeurs = computed(() => props.tableau.rangees.map((r) => valeur(r.at(-1))))
const chiffre = computed(() => valeurs.value.filter((v) => v !== null).length >= Math.max(2, props.tableau.rangees.length * 0.75))
const maximum = computed(() => Math.max(...valeurs.value.filter((v) => v !== null), 1))

async function copier() {
  await navigator.clipboard?.writeText(tableauCsv(props.tableau)).catch(() => {})
  copie.value = true
  setTimeout(() => { copie.value = false }, 1600)
}
</script>

<template>
  <figure class="my-1 overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/8">
    <figcaption class="flex items-center justify-between gap-2 border-b px-2 py-1.5">
      <ToggleGroup v-if="chiffre" v-model="vue" type="single" size="sm" variant="default" aria-label="Lecture du tableau">
        <ToggleGroupItem value="tableau" aria-label="Lire en tableau"><HugeiconsIcon :icon="TableIcon" /></ToggleGroupItem>
        <ToggleGroupItem value="barres" aria-label="Lire en barres"><HugeiconsIcon :icon="ChartBarLineIcon" /></ToggleGroupItem>
      </ToggleGroup>
      <span v-else />
      <Button size="xs" variant="ghost" @click="copier">
        <HugeiconsIcon :icon="copie ? Tick02Icon : Copy01Icon" data-icon="inline-start" />
        {{ copie ? 'Copié' : 'Copier pour un tableur' }}
      </Button>
    </figcaption>

    <Table v-if="vue === 'tableau'">
      <TableHeader>
        <TableRow class="hover:bg-transparent">
          <TableHead v-for="(e, i) in tableau.entetes" :key="i" :class="tableau.alignes[i] === 'droite' && 'text-right'" class="h-9 px-4 text-xs">{{ e }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="(r, j) in tableau.rangees" :key="j">
          <TableCell v-for="(c, i) in r" :key="i" class="px-4 py-2 whitespace-normal" :class="tableau.alignes[i] === 'droite' && 'text-right tabular-nums'">{{ c }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <ol v-else class="flex flex-col gap-2 px-4 py-3.5" :aria-label="tableau.entetes.join(', ')">
      <li v-for="(r, j) in tableau.rangees" :key="j" class="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
        <span class="truncate" :title="r[0]">{{ r[0] }}</span>
        <span class="h-2 overflow-hidden rounded-full bg-muted">
          <span class="block h-full rounded-full bg-primary transition-[transform] duration-700 ease-out origin-left" :style="{ transform: `scaleX(${(valeurs[j] ?? 0) / maximum})` }" />
        </span>
        <span class="text-right text-xs font-medium tabular-nums text-muted-foreground">{{ r.at(-1) }}</span>
      </li>
    </ol>
  </figure>
</template>
