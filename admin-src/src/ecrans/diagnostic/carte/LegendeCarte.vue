<script setup>
import { computed, inject, ref } from 'vue'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import Icone from '@/components/Icone.vue'
import { legendeDe } from '../lib/carte.js'
import Flottant from './Flottant.vue'

/* La légende de la carte d'une réponse : la phrase qui dit ce que la carte
 * montre (quand le moteur l'a composée), puis une entrée par ce qui se voit. */
const props = defineProps({
  echange: { type: Object, required: true },
  ouverte: { type: Boolean, default: true },
  sombre: { type: Boolean, default: false }, // les encres de la carte, pour les couleurs qui en dépendent
  traficDuMoment: { type: Boolean, default: false },
})
const { territoire } = inject('diagnostic')
const planDe = inject('planDe')

const lecture = computed(() => {
  void props.echange.vc
  const r = props.echange.r
  const entrees = legendeDe(r, planDe(props.echange), territoire.noms.value, { sombre: props.sombre, traficDuMoment: props.traficDuMoment })
  return { entrees, pourquoi: r.composition?.pourquoi?.trim() || '' }
})
const ouvert = ref(props.ouverte)
</script>

<template>
  <Flottant v-if="lecture.entrees.length" class="w-80 max-w-full p-1.5" data-legende>
    <Collapsible v-model:open="ouvert">
      <CollapsibleTrigger class="group/legende flex w-full items-center gap-2 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
        <span class="flex-1 font-medium">Légende</span>
        <Icone :icone="ArrowDown01Icon" class="size-4 text-muted-foreground transition-transform group-data-[state=open]/legende:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <div class="flex max-h-72 flex-col gap-2 overflow-y-auto px-2.5 pt-0.5 pb-2">
          <p v-if="lecture.pourquoi" class="text-pretty text-muted-foreground">{{ lecture.pourquoi }}</p>
          <ul class="flex flex-col gap-1.5">
            <li v-for="x in lecture.entrees" :key="x.texte" :class="['flex items-start gap-2.5', x.forme === 'titre' && 'pt-1 font-medium', x.fond && 'text-muted-foreground']">
              <span v-if="x.forme === 'texte'" class="w-4 shrink-0" aria-hidden="true" />
              <span v-else-if="x.forme !== 'titre'" class="mt-1.5 flex w-4 shrink-0 justify-center" aria-hidden="true">
                <span v-if="x.forme === 'ligne'" class="h-1 w-4 rounded-full" :style="{ background: x.couleur, opacity: x.fond ? 0.5 : 1 }" />
                <span v-else-if="x.forme === 'surface'" class="h-2.5 w-4 rounded-[3px]" :style="{ background: x.couleur, opacity: 0.45 }" />
                <span v-else-if="x.forme === 'degrade'" class="h-2 w-4 rounded-full" :style="{ background: `linear-gradient(90deg, ${x.degrade.join(', ')})` }" />
                <span v-else class="size-2.5 rounded-full" :style="{ background: x.couleur, opacity: x.fond ? 0.5 : 1 }" />
              </span>
              <span class="min-w-0 leading-snug text-pretty">{{ x.texte }}</span>
            </li>
          </ul>
        </div>
      </CollapsibleContent>
    </Collapsible>
  </Flottant>
</template>
