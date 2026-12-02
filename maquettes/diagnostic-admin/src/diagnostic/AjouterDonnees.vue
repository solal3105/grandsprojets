<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import { Alert02Icon, BicycleIcon, CheckmarkCircle02Icon, Navigation03Icon, Upload04Icon } from '@hugeicons/core-free-icons'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

/* Le catalogue des sources, repris de l'actuel Diagnostic terrain : des
 * sources que l'on branche en un geste, et un fichier pour tout le reste. */
const ouvert = defineModel('open', { type: Boolean, default: false })

const SOURCES = [
  { titre: 'Un fichier', texte: 'GeoJSON, CSV géolocalisé, shapefile ou archive zip. Les exports Strava Metro sont reconnus.', icone: Upload04Icon },
  { titre: 'Waze for Cities', texte: 'Les alertes et les ralentissements de votre flux partenaire, relus à chaque ouverture.', icone: Navigation03Icon },
  { titre: 'Compteurs vélo', texte: 'Les compteurs publics de votre territoire, avec leurs moyennes journalières.', icone: BicycleIcon, deja: true },
  { titre: 'Accidents corporels', texte: 'Le fichier national, filtré sur vos communes, victimes comprises.', icone: Alert02Icon, deja: true },
]
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent class="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Ajouter des données</DialogTitle>
        <DialogDescription>L'assistant les lit dès qu'elles sont enregistrées dans l'espace.</DialogDescription>
      </DialogHeader>
      <ul class="flex flex-col gap-2">
        <li v-for="s in SOURCES" :key="s.titre">
          <button
            type="button" :disabled="s.deja"
            class="flex w-full items-start gap-3.5 rounded-2xl p-3.5 text-left ring-1 ring-foreground/8 transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-default disabled:hover:bg-transparent"
          >
            <span class="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><HugeiconsIcon :icon="s.icone" class="size-4" /></span>
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-medium">{{ s.titre }}</span>
              <span class="mt-0.5 block text-sm text-muted-foreground text-pretty">{{ s.texte }}</span>
            </span>
            <span v-if="s.deja" class="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs text-muted-foreground">
              <HugeiconsIcon :icon="CheckmarkCircle02Icon" class="size-3.5 text-primary" />Déjà dans l'espace
            </span>
          </button>
        </li>
      </ul>
      <p class="text-xs text-muted-foreground">Dans la maquette, ce catalogue est montré sans être branché.</p>
    </DialogContent>
  </Dialog>
</template>
