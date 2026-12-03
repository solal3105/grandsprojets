<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { Button } from '@/components/ui/button'

/* La barre qui monte au bas de l'écran dès qu'un réglage a changé : on
 * enregistre, ou on revient à ce qui est en place. Tant que rien n'a changé,
 * elle reste cachée : la page dit d'elle-même que tout est enregistré. */
defineProps({
  visible: { type: Boolean, default: false },
  envoi: { type: Boolean, default: false },
  libelle: { type: String, default: 'Enregistrer' },
})
const emit = defineEmits(['enregistrer', 'annuler'])
</script>

<template>
  <div class="sticky bottom-4 z-30 mt-8 flex justify-center" :aria-hidden="!visible">
    <AnimatePresence>
      <Motion
        v-if="visible"
        :initial="{ opacity: 0, y: 16 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: 16 }"
        :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
        role="region"
        aria-label="Modifications non enregistrées"
        class="flex w-full items-center gap-2 rounded-full bg-popover p-2 text-popover-foreground shadow-lg ring-1 ring-foreground/10 sm:w-auto sm:pl-5"
      >
        <p class="hidden pr-2 text-sm font-medium whitespace-nowrap sm:block">Modifications non enregistrées</p>
        <Button variant="ghost" class="flex-1 sm:flex-none" :disabled="envoi" @click="emit('annuler')">Annuler<span class="max-sm:hidden">&nbsp;les modifications</span></Button>
        <Button class="flex-1 sm:flex-none" :disabled="envoi" @click="emit('enregistrer')">
          <template v-if="envoi">Enregistrement…</template>
          <template v-else><span class="sm:hidden">Enregistrer</span><span class="max-sm:hidden">{{ libelle }}</span></template>
        </Button>
      </Motion>
    </AnimatePresence>
  </div>
</template>
