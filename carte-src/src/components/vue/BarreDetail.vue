<script setup>
import { onMounted, ref } from 'vue'
import { ArrowLeft01Icon, Link01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { useEchap } from '@/composables/page.js'
import { partager } from '@/lib/partage.js'

/* La barre d'un élément ouvert : revenir à la liste, l'action la plus
 * fréquente, à l'encre et toujours en vue (elle reste en haut quand on fait
 * défiler l'élément) ; et copier son adresse pour la partager (elle rouvre la
 * carte sur lui). Une page personnelle n'a pas d'adresse à partager. Au
 * clavier, l'élément ouvert prend le focus par ce retour, et Échap y revient. */
defineProps({
  retour: { type: String, required: true },
  partage: { type: Boolean, default: true },
})
const emit = defineEmits(['fermer'])

const bouton = ref(null)
onMounted(() => bouton.value?.$el?.focus({ preventScroll: true }))
useEchap(() => emit('fermer'))
const COPIEE = { titre: 'Adresse copiée', texte: 'Elle rouvre la carte sur cet élément.' }
</script>

<template>
  <div class="sticky top-0 z-10 flex items-center justify-between gap-2 pt-2 pb-1">
    <Button ref="bouton" class="h-10 rounded-full pr-4 pl-3 text-[0.875rem] shadow-[0_6px_16px_-6px_rgb(0_0_0/0.35)]" @click="emit('fermer')">
      <Icone :icone="ArrowLeft01Icon" data-icon="inline-start" />
      {{ retour }}
    </Button>
    <Button
      v-if="partage"
      variant="secondary"
      size="icon"
      aria-label="Partager"
      class="size-10 rounded-full bg-background/90 ring-1 ring-foreground/10 backdrop-blur hover:bg-background dark:bg-white/10"
      @click="partager({ copiee: COPIEE })"
    >
      <Icone :icone="Link01Icon" />
    </Button>
  </div>
</template>
