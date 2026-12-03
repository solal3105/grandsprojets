<script setup>
import { computed } from 'vue'
import { DatabaseIcon, Navigation03Icon, Upload04Icon } from '@hugeicons/core-free-icons'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Icone from '@/components/Icone.vue'

/* Ce que la collectivité peut ajouter aux données de l'assistant : un
 * fichier, ou le flux Waze for Cities qu'elle reçoit en partenaire. Les
 * données nationales (accidents, Baromètre vélo, compteurs, aménagements) ne
 * s'y trouvent pas : le territoire de l'assistant les lit déjà. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({ waze: { type: Boolean, default: false } })
const emit = defineEmits(['choisir'])
const choix = computed(() => [
  { cle: 'fichier', icone: Upload04Icon, titre: 'Un fichier', texte: 'Des relevés, des remontées d\'habitants, des comptages ou un export Strava Metro : GeoJSON, shapefile, tableau CSV ou archive zip.' },
  { cle: 'waze', icone: Navigation03Icon, titre: props.waze ? 'Remplacer le flux Waze for Cities' : 'Un flux Waze for Cities', texte: 'Les alertes des conducteurs et les ralentissements, lus en direct à chaque question.' },
])
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent class="sm:max-w-lg" data-ajout-donnees>
      <DialogHeader class="gap-3">
        <span class="flex size-11 items-center justify-center rounded-2xl bg-muted [&_svg]:size-5" aria-hidden="true"><Icone :icone="DatabaseIcon" /></span>
        <DialogTitle class="font-heading text-xl font-semibold tracking-tight">Ajouter des données</DialogTitle>
        <DialogDescription class="text-pretty">L'assistant les lit dès la question suivante, avec celles du territoire. Elles ne servent qu'à cet espace.</DialogDescription>
      </DialogHeader>
      <div class="grid gap-2">
        <button
          v-for="s in choix" :key="s.cle" type="button" :data-choix="s.cle"
          class="flex w-full items-start gap-3.5 rounded-2xl p-3.5 text-left ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          @click="emit('choisir', s.cle)"
        >
          <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground/70 [&_svg]:size-5" aria-hidden="true"><Icone :icone="s.icone" /></span>
          <span class="min-w-0">
            <span class="block text-sm font-medium">{{ s.titre }}</span>
            <span class="mt-0.5 block text-[0.8rem] text-pretty text-muted-foreground">{{ s.texte }}</span>
          </span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
