<script setup>
import { computed, ref, watch } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowDown01Icon, CalculatorIcon, ListViewIcon, MapsIcon, MapsLocation01Icon, PencilEdit02Icon, RankingIcon, Route01Icon, TextIcon,
} from '@hugeicons/core-free-icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Spinner } from '@/components/ui/spinner'

/* Ce que fait l'assistant avant de répondre, une ligne par geste. Ouvert
 * pendant la recherche, replié en une ligne une fois la réponse écrite. */
const props = defineProps({
  etapes: { type: Array, default: () => [] },
  phase: { type: String, default: 'attente' },
  ecoule: { type: Number, default: 0 },
})

const ICONES = { zone: MapsLocation01Icon, trajet: Route01Icon, liste: ListViewIcon, calcul: CalculatorIcon, classement: RankingIcon, carte: MapsIcon, lecture: TextIcon, redaction: PencilEdit02Icon }
const ouvert = ref(props.phase !== 'terminee')
watch(() => props.phase, (p) => { ouvert.value = p === 'recherche' })

const secondes = computed(() => Math.max(1, Math.round(props.ecoule / 1000)))
const resume = computed(() => {
  if (props.phase === 'recherche') return `Je cherche, ${secondes.value} s`
  if (props.phase === 'redaction') return `Recherche faite en ${props.etapes.length} étapes, j'écris la réponse`
  return `Recherche en ${props.etapes.length} étapes, ${secondes.value} s`
})
</script>

<template>
  <Collapsible v-model:open="ouvert">
    <CollapsibleTrigger class="group/etapes inline-flex items-center gap-2 rounded-full py-1 pr-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
      <Spinner v-if="phase === 'recherche' || phase === 'redaction'" class="size-3.5 text-primary" />
      <span>{{ resume }}</span>
      <HugeiconsIcon :icon="ArrowDown01Icon" class="size-3.5 transition-transform group-data-[state=open]/etapes:rotate-180" />
    </CollapsibleTrigger>
    <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
      <TransitionGroup tag="ol" class="relative mt-2 flex flex-col gap-0.5 pl-1" enter-from-class="opacity-0 -translate-y-1 blur-[2px]" enter-active-class="transition duration-300 ease-out">
        <li v-for="(e, i) in etapes" :key="i" class="relative flex items-start gap-3 py-1 text-sm">
          <span v-if="i < etapes.length - 1" class="absolute top-7 bottom-[-0.375rem] left-[11px] w-px bg-border" aria-hidden="true" />
          <span class="relative grid size-6 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground" :class="e.enCours && 'bg-primary/12 text-primary'">
            <Spinner v-if="e.enCours" class="size-3.5" />
            <HugeiconsIcon v-else :icon="ICONES[e.type] || CalculatorIcon" class="size-3.5" />
          </span>
          <span class="pt-0.5 leading-snug" :class="e.enCours ? 'text-foreground' : 'text-muted-foreground'">{{ e.texte }}</span>
        </li>
      </TransitionGroup>
    </CollapsibleContent>
  </Collapsible>
</template>
