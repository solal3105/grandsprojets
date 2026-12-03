<script setup>
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import Icone from './Icone.vue'

/* Une liste vide : ce qui se passe, puis ce qu'on peut faire (slot). */
defineProps({
  icone: { type: [Array, Object], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
})
</script>

<template>
  <Empty class="border-0">
    <EmptyHeader>
      <EmptyMedia variant="icon"><Icone :icone="icone" /></EmptyMedia>
      <EmptyTitle>{{ titre }}</EmptyTitle>
      <EmptyDescription v-if="texte">{{ texte }}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent v-if="$slots.default"><slot /></EmptyContent>
  </Empty>
</template>
