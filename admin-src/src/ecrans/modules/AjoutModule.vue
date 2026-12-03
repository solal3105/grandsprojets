<script setup>
import { PuzzleIcon } from '@hugeicons/core-free-icons'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Icone from '@/components/Icone.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { TEINTES } from '@/cadre/sections.js'

/* Les modules que l'espace n'a pas encore : un clic en ajoute un, allumé,
 * avec le nom et l'icône de départ de son modèle. */
const ouvert = defineModel({ type: Boolean, default: false })
defineProps({ modeles: { type: Array, required: true } }) // [{ cle, label, icon_class, description }]
const emit = defineEmits(['choisir'])
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent id="mod-add-dialog" class="sm:max-w-lg">
      <DialogHeader class="gap-3">
        <span class="flex size-11 items-center justify-center rounded-2xl bg-muted [&_svg]:size-5" aria-hidden="true"><Icone :icone="PuzzleIcon" /></span>
        <DialogTitle class="font-heading text-xl font-semibold tracking-tight">Ajouter un module</DialogTitle>
        <DialogDescription class="text-pretty">Il paraît aussitôt sur la carte publique de l'espace. Son nom et son icône se changent ensuite.</DialogDescription>
      </DialogHeader>
      <div class="grid gap-2">
        <button
          v-for="t in modeles"
          :key="t.cle"
          type="button"
          :data-key="t.cle"
          class="flex w-full items-center gap-3.5 rounded-2xl p-3 text-left ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          @click="emit('choisir', t)"
        >
          <TuileIcone :icone="t.icon_class" :class="TEINTES[t.cle]" />
          <span class="min-w-0">
            <span class="block text-sm font-medium">{{ t.label }}</span>
            <span class="block text-[0.8rem] text-pretty text-muted-foreground">{{ t.description }}</span>
          </span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
