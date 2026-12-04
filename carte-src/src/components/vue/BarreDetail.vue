<script setup>
import { toast } from 'vue-sonner'
import { ArrowLeft01Icon, Link01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'

/* La barre d'un élément ouvert : revenir à la liste, et copier son adresse
 * pour la partager (elle rouvre la carte sur lui). Une page personnelle n'a
 * pas d'adresse à partager. */
defineProps({
  retour: { type: String, required: true },
  partage: { type: Boolean, default: true },
})
defineEmits(['fermer'])

async function partager() {
  const adresse = location.href
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ url: adresse, title: document.title })
    else {
      await navigator.clipboard.writeText(adresse)
      toast.success('Adresse copiée', { description: 'Elle rouvre la carte sur cet élément.' })
    }
  } catch { /* partage annulé */ }
}
</script>

<template>
  <div class="flex items-center justify-between gap-2">
    <Button variant="ghost" size="sm" class="-ml-2 text-muted-foreground hover:text-foreground" @click="$emit('fermer')">
      <Icone :icone="ArrowLeft01Icon" data-icon="inline-start" />
      {{ retour }}
    </Button>
    <Button v-if="partage" variant="ghost" size="icon-sm" aria-label="Partager" class="text-muted-foreground hover:text-foreground" @click="partager">
      <Icone :icone="Link01Icon" />
    </Button>
  </div>
</template>
