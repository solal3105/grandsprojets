<script setup>
import { computed } from 'vue'
import IconeModule from '@/components/IconeModule.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { TEINTES } from '@/cadre/sections.js'
import { iconeDeLaGamme } from '@/lib/icone-choisie.js'
import { cn } from '@/lib/utils.js'

/* L'icône d'un module dans l'espace, telle que la carte publique la montre :
 * celle de la gamme, ou celle que l'espace a choisie, sur une tuile à la
 * couleur du module. */
const props = defineProps({
  cle: { type: String, required: true },
  icone: { type: String, default: '' },
  class: { type: null, default: undefined },
})
const gamme = computed(() => iconeDeLaGamme(props.cle, props.icone))
</script>

<template>
  <IconeModule v-if="gamme" :module="cle" :class="cn('size-10', props.class)" />
  <TuileIcone v-else :icone="icone" repli="fa-solid fa-layer-group" :class="cn(TEINTES[cle], props.class)" />
</template>
