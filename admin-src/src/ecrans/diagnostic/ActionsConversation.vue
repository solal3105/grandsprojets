<script setup>
import { Add01Icon, Clock01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'

/* Les deux gestes de l'en-tête d'une conversation, dans l'administration et
 * dans l'essai public : rouvrir une question posée, en poser une nouvelle.
 * `petit` : en icônes seules, leur nom en info-bulle. */
defineProps({ petit: { type: Boolean, default: false } })
defineEmits(['historique', 'nouvelle'])
</script>

<template>
  <Tooltip :disabled="!petit">
    <TooltipTrigger as-child>
      <Button variant="ghost" :size="petit ? 'icon-sm' : 'sm'" aria-label="Questions posées" data-action="historique" @click="$emit('historique')">
        <Icone :icone="Clock01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="max-lg:hidden">Questions posées</span>
      </Button>
    </TooltipTrigger>
    <TooltipContent>Questions posées</TooltipContent>
  </Tooltip>
  <Tooltip :disabled="!petit">
    <TooltipTrigger as-child>
      <Button variant="outline" :size="petit ? 'icon-sm' : 'sm'" aria-label="Nouvelle question" data-action="nouvelle" @click="$emit('nouvelle')">
        <Icone :icone="Add01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="max-lg:hidden">Nouvelle question</span>
      </Button>
    </TooltipTrigger>
    <TooltipContent>Nouvelle question</TooltipContent>
  </Tooltip>
</template>
