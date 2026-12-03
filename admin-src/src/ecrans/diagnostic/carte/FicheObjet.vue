<script setup>
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import Flottant from './Flottant.vue'

/* La fiche de l'objet choisi sur la carte (lib/fiche.js). */
defineProps({ fiche: { type: Object, required: true } }) // { couche, titre, details, champs, note }
const emit = defineEmits(['fermer'])
</script>

<template>
  <Flottant class="w-80 max-w-full p-4" role="dialog" :aria-label="fiche.titre" data-fiche>
    <div class="flex items-start gap-3">
      <div class="min-w-0 flex-1">
        <p class="text-xs text-muted-foreground">{{ fiche.couche }}</p>
        <p class="mt-0.5 leading-snug font-medium text-balance">{{ fiche.titre }}</p>
        <p v-if="fiche.details" class="mt-1 text-pretty text-muted-foreground">{{ fiche.details }}</p>
      </div>
      <Button size="icon-xs" variant="ghost" class="-mt-1 -mr-1.5" aria-label="Fermer la fiche" @click="emit('fermer')">
        <Icone :icone="Cancel01Icon" />
      </Button>
    </div>
    <dl v-if="fiche.champs.length" class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t pt-3">
      <template v-for="[k, v] in fiche.champs" :key="k">
        <dt class="text-muted-foreground">{{ k }}</dt>
        <dd class="text-right font-medium break-words tabular-nums">{{ v }}</dd>
      </template>
    </dl>
    <p v-if="fiche.note" class="mt-3 text-xs text-pretty text-muted-foreground">{{ fiche.note }}</p>
  </Flottant>
</template>
