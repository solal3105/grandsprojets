<script setup>
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import { couleurDonnee } from '@/lib/presentation.js'

/* Un état (le statut d'un signalement, l'avancement d'un chantier) : son
 * libellé précédé d'un point à sa couleur, sur une pastille sobre. */
const props = defineProps({
  libelle: { type: String, required: true },
  couleur: { type: String, default: '' },
})
const point = computed(() => couleurDonnee(props.couleur, 'currentColor'))
</script>

<template>
  <Badge variant="outline" class="h-6 gap-1.5 px-2.5 font-medium">
    <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: point }" aria-hidden="true" />
    {{ libelle }}
  </Badge>
</template>
