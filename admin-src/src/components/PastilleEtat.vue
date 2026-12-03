<script setup>
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import { couleurDonnee } from '@/lib/presentation.js'

/* Un état (le statut d'un signalement, l'avancement d'un chantier) : son
 * libellé précédé d'un point à sa couleur, sur une pastille sobre. La couleur
 * est une donnée de l'espace (`couleur`) ou, pour un vocabulaire fixe comme
 * l'avancement d'un chantier, une classe du thème (`teinte`, « bg-success »). */
const props = defineProps({
  libelle: { type: String, required: true },
  couleur: { type: String, default: '' },
  teinte: { type: String, default: '' },
})
const point = computed(() => couleurDonnee(props.couleur, 'currentColor'))
</script>

<template>
  <Badge variant="outline" class="h-6 gap-1.5 px-2.5 font-medium">
    <span :class="['size-1.5 shrink-0 rounded-full', teinte]" :style="teinte ? undefined : { backgroundColor: point }" aria-hidden="true" />
    {{ libelle }}
  </Badge>
</template>
