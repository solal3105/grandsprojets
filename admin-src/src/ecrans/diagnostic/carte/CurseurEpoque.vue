<script setup>
import { computed } from 'vue'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import Icone from '@/components/Icone.vue'
import { CREDIT_IGN } from '@/lib/carte/epoques.js'
import { cranDeLaPart, lectureDuCurseur, partDuCran } from '../lib/epoque.js'
import Flottant from './Flottant.vue'

/* Le curseur qui remonte le temps sur la carte : à gauche l'époque où la
 * conversation est remontée, à droite aujourd'hui, et l'image passe de l'une
 * à l'autre. Il nomme ce qu'on regarde et son auteur, l'IGN ; ses deux bouts
 * sont des boutons, pour y aller d'un geste. `part` : ce qu'on voit de
 * l'époque, de 0 (aujourd'hui) à 1 (l'époque seule). Ce que le curseur montre
 * est aussi dit en mots, pour qui ne voit pas la carte. */
const props = defineProps({
  epoque: { type: Object, required: true }, // la ligne du catalogue (lib/carte/epoques.js)
  part: { type: Number, default: 1 },
})
const emit = defineEmits(['update:part', 'quitter'])
const lecture = computed(() => lectureDuCurseur(props.epoque, props.part))
const bout = (actif) => ['shrink-0 rounded-full px-1 py-1.5 text-xs whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50', actif ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground']
</script>

<template>
  <Flottant class="flex w-80 max-w-full flex-col py-1.5 pr-2 pl-4" role="group" aria-label="Remonter le temps sur la carte" data-epoque>
    <div class="flex items-center gap-2">
      <p class="min-w-0 flex-1 truncate text-xs text-muted-foreground">{{ lecture.nom }} · {{ CREDIT_IGN }}</p>
      <Button size="icon-xs" variant="ghost" class="shrink-0 rounded-full" aria-label="Quitter cette époque" @click="emit('quitter')"><Icone :icone="Cancel01Icon" /></Button>
    </div>
    <div class="flex items-center gap-2 pr-2">
      <button type="button" :class="bout(part === 1)" :aria-label="`Montrer ${lecture.periode}`" @click="emit('update:part', 1)">{{ lecture.periode }}</button>
      <Slider
        :model-value="[cranDeLaPart(part)]" :min="0" :max="100" :step="5" class="min-w-16 flex-1"
        :aria-label="`De ${lecture.periode} à aujourd'hui`"
        @update:model-value="(v) => emit('update:part', partDuCran(v[0]))"
      />
      <button type="button" :class="bout(part === 0)" aria-label="Montrer aujourd'hui" @click="emit('update:part', 0)">Aujourd'hui</button>
    </div>
    <p class="sr-only" role="status">{{ lecture.montre }}</p>
  </Flottant>
</template>
