<script setup>
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'

/* Les questions déjà posées dans l'espace. Dans l'écran réel, elles sont
 * gardées dans l'espace et partagées avec son équipe. */
defineProps({
  enregistrements: { type: Array, default: () => [] },
})
const ouvert = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['ouvrir'])
</script>

<template>
  <Sheet v-model:open="ouvert">
    <SheetContent side="right" class="w-full gap-0 sm:max-w-md">
      <SheetHeader class="border-b">
        <SheetTitle>Questions posées</SheetTitle>
        <SheetDescription>Gardées dans l'espace et partagées avec son équipe.</SheetDescription>
      </SheetHeader>
      <ul class="flex flex-col overflow-y-auto p-2">
        <li v-for="e in enregistrements" :key="e.id">
          <button
            type="button" class="flex w-full flex-col gap-1 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            @click="emit('ouvrir', e); ouvert = false"
          >
            <span class="line-clamp-2 text-sm leading-snug">{{ e.question }}</span>
            <span class="text-xs text-muted-foreground">Grenoble, {{ Math.round(e.ms / 1000) }} s de recherche</span>
          </button>
        </li>
      </ul>
    </SheetContent>
  </Sheet>
</template>
