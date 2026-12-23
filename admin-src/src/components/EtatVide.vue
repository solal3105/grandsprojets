<script setup>
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { cn } from '@/lib/utils.js'
import Icone from './Icone.vue'

/* Une liste vide, une page sans contenu ou une lecture en échec : ce qui se
 * passe, en une phrase, puis ce qu'on peut faire (slot, un ou deux boutons).
 * `seul` le pose sur un fond en pointillés quand il n'est pas dans une carte.
 * Le texte peut commencer par un refus de la base, écrit sans majuscule pour
 * suivre « … : » dans un message : sa première lettre passe en capitale. */
const props = defineProps({
  icone: { type: [Array, Object], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
  seul: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
</script>

<template>
  <Empty :class="cn('gap-5 px-6 py-14', props.seul ? 'border border-dashed bg-muted/30' : 'border-0', props.class)">
    <EmptyHeader class="max-w-md gap-1.5">
      <EmptyMedia variant="icon" class="mb-3 size-12 rounded-2xl bg-background text-foreground/80 shadow-sm ring-1 ring-foreground/8 [&_svg:not([class*=size-])]:size-6">
        <Icone :icone="icone" />
      </EmptyMedia>
      <EmptyTitle class="text-base font-semibold">{{ titre }}</EmptyTitle>
      <EmptyDescription v-if="texte" class="text-pretty first-letter:uppercase">{{ texte }}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent v-if="$slots.default" class="flex-row flex-wrap justify-center gap-2"><slot /></EmptyContent>
  </Empty>
</template>
