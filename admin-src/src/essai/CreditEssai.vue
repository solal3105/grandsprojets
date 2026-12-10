<script setup>
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import * as mesure from './mesure.js'
import { visiteur } from './visiteur.js'

/* La jauge de l'essai, dans l'en-tête : un anneau qui se vide à mesure que
 * les réponses engagent le crédit (jamais un montant). Elle ouvre la fenêtre
 * de l'essai (OffreEssai.vue). `compacte` : l'anneau seul (téléphone). */
defineProps({ compacte: { type: Boolean, default: false } })

const R = 7, TOUR = 2 * Math.PI * R
const credit = computed(() => visiteur.credit)
const reste = computed(() => Math.max(0, Math.min(1, 1 - (credit.value?.part || 0))))
const libelle = computed(() => (credit.value?.epuise ? 'Essai terminé' : credit.value?.confirme || credit.value?.stand ? 'Essai prolongé' : 'Essai gratuit'))
const detail = computed(() => (credit.value?.epuise ? 'Votre essai est terminé' : `Il vous reste ${Math.round(reste.value * 100)} % de votre essai`))

function ouvrir() {
  visiteur.offre = true
  mesure.offreOuverte('gauge')
}
</script>

<template>
  <Button
    variant="outline" :size="compacte ? 'icon-sm' : 'sm'" class="rounded-full" :aria-label="`${detail}. Voir l'essai`" :title="detail" data-action="credit"
    :data-reste="Math.round(reste * 100)" @click="ouvrir"
  >
    <svg viewBox="0 0 18 18" class="size-4 shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="9" cy="9" :r="R" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="2.5" />
      <circle
        cx="9" cy="9" :r="R" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
        :stroke-dasharray="TOUR" :stroke-dashoffset="TOUR * (1 - reste)" class="transition-[stroke-dashoffset] duration-700 ease-out"
      />
    </svg>
    <span v-if="!compacte">{{ libelle }}</span>
  </Button>
</template>
