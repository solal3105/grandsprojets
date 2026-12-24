<script setup>
import { computed, inject } from 'vue'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { Stepper, StepperIndicator, StepperItem, StepperSeparator, StepperTitle } from '@/components/ui/stepper'
import Icone from '@/components/Icone.vue'
import { STATUTS_CLOS, couleurStatut, libelleStatut } from './referentiel.js'

/* Où en est un signalement, en quatre étapes que tous suivent : reçu, pris en
 * compte, en cours, clos. Les étapes passées sont cochées, l'étape du moment
 * prend la couleur de son statut ; la dernière porte le mot de la clôture
 * (résolu, non retenu...) quand le signalement est clos. C'est une liste
 * ordonnée, sans titres : chaque étape dit au lecteur d'écran si elle est
 * franchie, actuelle ou à venir, ce que l'écran montre par la coche et la
 * couleur ; les chiffres et le message de reka-ui (en anglais) se taisent. */
const props = defineProps({ statut: { type: String, required: true } })
const referentiel = inject('referentiel')

const ETAPES = [['nouveau'], ['pris_en_compte'], ['en_cours'], STATUTS_CLOS]
const etape = computed(() => ETAPES.findIndex((statuts) => statuts.includes(props.statut)) + 1 || 1)
const libelles = computed(() => [
  libelleStatut(referentiel, 'nouveau'),
  libelleStatut(referentiel, 'pris_en_compte'),
  libelleStatut(referentiel, 'en_cours'),
  STATUTS_CLOS.includes(props.statut) ? libelleStatut(referentiel, props.statut) : 'Clos',
])
const couleur = computed(() => couleurStatut(referentiel, props.statut))
const situation = (i) => (i + 1 < etape.value ? 'étape franchie' : i + 1 === etape.value ? 'étape actuelle' : 'étape à venir')
</script>

<template>
  <Stepper as="ol" role="list" :model-value="etape" :announce="false" class="flex w-full items-start" aria-label="Parcours du signalement">
    <StepperItem
      v-for="(libelle, i) in libelles"
      :key="i"
      as="li"
      :step="i + 1"
      :completed="i + 1 < etape"
      disabled
      class="relative flex flex-1 flex-col items-center gap-0 data-[disabled]:pointer-events-none"
    >
      <StepperSeparator
        v-if="i < libelles.length - 1"
        class="absolute top-4 right-[calc(-50%+1.25rem)] left-[calc(50%+1.25rem)] block h-0.5 rounded-full bg-foreground/10 group-data-[disabled]:opacity-100 group-data-[state=completed]:bg-primary/60"
      />
      <StepperIndicator
        aria-hidden="true"
        class="relative z-10 size-8 bg-background text-xs font-semibold text-muted-foreground group-data-[disabled]:opacity-100 group-data-[state=completed]:bg-primary group-data-[state=completed]:text-primary-foreground group-data-[state=active]:bg-background group-data-[state=active]:ring-[2.5px]"
        :style="i + 1 === etape ? { '--tw-ring-color': couleur, color: couleur } : null"
      >
        <Icone v-if="i + 1 < etape" :icone="Tick02Icon" class="size-4" />
        <span v-else-if="i + 1 === etape" class="size-2.5 rounded-full" :style="{ backgroundColor: couleur }" />
        <span v-else>{{ i + 1 }}</span>
      </StepperIndicator>
      <StepperTitle as="span" :class="['mt-2 block px-1 text-center text-xs leading-tight font-medium text-balance whitespace-normal', i + 1 > etape ? 'text-muted-foreground' : 'text-foreground']">
        {{ libelle }}<span class="sr-only"> ({{ situation(i) }})</span>
      </StepperTitle>
    </StepperItem>
  </Stepper>
</template>
