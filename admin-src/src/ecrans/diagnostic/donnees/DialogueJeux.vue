<script setup>
import { computed } from 'vue'
import { DatabaseIcon } from '@hugeicons/core-free-icons'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Icone from '@/components/Icone.vue'
import { nombre } from '@/lib/nombres.js'
import { totalDesJeux } from '../lib/territoire.js'
import ListeJeux from './ListeJeux.vue'

/* Tous les jeux de données que lit l'assistant sur le territoire, ouverts
 * depuis l'accueil ou la légende de la carte, dans l'administration comme
 * dans l'essai public. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  groupes: { type: Array, required: true },
  nom: { type: String, default: '' },
})
const total = computed(() => totalDesJeux(props.groupes))
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent class="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-2xl" data-dialogue-jeux>
      <DialogHeader class="gap-2 border-b p-5 pr-12 sm:gap-3 sm:p-6">
        <span class="hidden size-11 items-center justify-center rounded-2xl bg-muted sm:flex [&_svg]:size-5" aria-hidden="true"><Icone :icone="DatabaseIcon" /></span>
        <DialogTitle class="font-heading text-xl font-semibold tracking-tight">Les {{ nombre(total) }} jeux de données de l'assistant</DialogTitle>
        <DialogDescription class="text-pretty">
          Tout ce qu'il lit pour répondre<template v-if="nom"> sur {{ nom }}</template>. Il cite la source de chaque chiffre dans ses réponses.
        </DialogDescription>
      </DialogHeader>
      <div class="min-h-0 overflow-y-auto p-4 sm:p-6">
        <ListeJeux :groupes="groupes" />
      </div>
    </DialogContent>
  </Dialog>
</template>
