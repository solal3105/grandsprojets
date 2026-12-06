<script setup>
import { Motion } from 'motion-v'
import { AlertCircleIcon, ArrowDataTransferHorizontalIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { etiquette } from '@/lib/carte-postale/epoques.js'

/* Les deux parties d'une carte comparée, au-dessus de la frise, chacune avec
 * son époque : la partie choisie est celle que la frise change. Entre les
 * deux, un bouton échange les époques de côté. Une époque que l'IGN ne couvre
 * pas ici porte la même alerte que sur la frise. */
defineProps({
  // Le nom des deux parties : À gauche et À droite, ou Autour et Dans le cercle
  parties: { type: Array, required: true },
  // L'époque de chaque partie : la première, puis la seconde
  epoques: { type: Array, required: true },
  vides: { type: Array, default: () => [] },
  sansAnimation: { type: Boolean, default: false },
})
const cote = defineModel({ type: String, default: 'seconde' })
const emit = defineEmits(['inverser'])
const COTES = ['premiere', 'seconde']
</script>

<template>
  <div class="relative">
    <ToggleGroup
      type="single"
      :spacing="11"
      :model-value="cote"
      aria-label="Partie de la carte que change la frise"
      class="grid w-full grid-cols-2"
      @update:model-value="(v) => v && (cote = v)"
    >
      <ToggleGroupItem
        v-for="(cle, i) in COTES"
        :key="cle"
        :value="cle"
        :data-cote="cle"
        :aria-label="`${parties[i]} : ${etiquette(epoques[i])}${vides.includes(epoques[i]?.id) ? ', sans image ici' : ''}`"
        class="relative h-auto min-w-0 flex-col items-start justify-center gap-0.5 rounded-2xl bg-foreground/[0.07] px-3.5 py-2 text-left text-foreground hover:bg-foreground/[0.12] hover:text-foreground aria-pressed:bg-transparent aria-pressed:text-background data-[state=on]:bg-transparent data-[state=on]:text-background"
      >
        <Motion
          v-if="cote === cle"
          layout-id="bascule-cote"
          class="absolute inset-0 rounded-2xl bg-foreground"
          :transition="sansAnimation ? { duration: 0 } : { type: 'spring', bounce: 0.2, duration: 0.5 }"
        />
        <span class="relative text-[0.6875rem] leading-tight font-medium opacity-70">{{ parties[i] }}</span>
        <span class="relative flex max-w-full items-center gap-1.5 text-sm leading-tight font-semibold">
          <span class="truncate">{{ etiquette(epoques[i]) }}</span>
          <Icone v-if="vides.includes(epoques[i]?.id)" :icone="AlertCircleIcon" class="size-3.5 shrink-0" />
        </span>
      </ToggleGroupItem>
    </ToggleGroup>
    <Button
      variant="ghost"
      size="icon"
      class="absolute top-1/2 left-1/2 size-9 -translate-1/2 rounded-full text-muted-foreground hover:text-foreground"
      aria-label="Échanger les deux époques"
      title="Échanger les deux époques"
      @click="emit('inverser')"
    >
      <Icone :icone="ArrowDataTransferHorizontalIcon" />
    </Button>
  </div>
</template>
