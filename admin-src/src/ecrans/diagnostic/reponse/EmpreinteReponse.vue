<script setup>
import { computed } from 'vue'
import { Leaf01Icon } from '@hugeicons/core-free-icons'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import Icone from '@/components/Icone.vue'
import { empreinte } from '../lib/empreinte.js'
import { accord, nombre } from '@/lib/nombres.js'

/* L'empreinte estimée de la réponse (carbone et eau), avec son équivalent
 * de tous les jours et la façon dont elle est calculée. */
const props = defineProps({ events: { type: Array, required: true } })

const e = computed(() => empreinte(props.events))
const grammes = computed(() => `${nombre(e.value.grammes, e.value.grammes < 1 ? 2 : 1)} g CO₂e`)
const voiture = computed(() => (e.value.metres < 1000 ? `${nombre(e.value.metres)} m` : `${nombre(e.value.metres / 1000, 1)} km`))
const douche = computed(() => {
  const s = e.value.secondes
  return `${nombre(s, s < 10 ? 1 : 0)} ${accord(s, 'seconde', 'secondes')}`
})
</script>

<template>
  <Popover v-if="e">
    <PopoverTrigger class="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs text-muted-foreground tabular-nums transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" data-empreinte>
      <Icone :icone="Leaf01Icon" class="size-3.5" />{{ grammes }}
    </PopoverTrigger>
    <PopoverContent align="end" class="w-80 text-sm">
      <p class="font-medium">Empreinte estimée de cette réponse</p>
      <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt class="text-muted-foreground">Carbone</dt>
        <dd><span class="font-medium tabular-nums">{{ grammes }}</span>, soit {{ voiture }} en voiture</dd>
        <dt class="text-muted-foreground">Eau</dt>
        <dd><span class="font-medium tabular-nums">{{ nombre(e.millilitres) }} mL</span>, soit {{ douche }} de douche</dd>
      </dl>
      <p class="mt-3 text-xs leading-5 text-pretty text-muted-foreground">
        Calculée sur les {{ nombre(e.jetons) }} jetons que le modèle a écrits, avec les facteurs publiés par Mistral et l'ADEME en 2025. C'est une estimation haute : les modèles de l'assistant sont plus petits, et OpenAI ne publie pas ses chiffres.
      </p>
    </PopoverContent>
  </Popover>
</template>
