<script setup>
import { ENGAGEMENTS, pourcent } from '@/data/tarification.mjs'
import { pluriel } from '@admin/nombres.js'

/* La durée d'un engagement ou d'un marché, et la remise de chaque durée :
 * elle baisse l'abonnement de tant pour cent, chaque année de la durée. */
const annees = defineModel({ type: Number, required: true })
defineProps({ libelle: { type: String, required: true } })
</script>

<template>
  <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" :aria-label="libelle">
    <button
      v-for="e in ENGAGEMENTS" :key="e.annees"
      type="button"
      role="radio"
      :aria-checked="annees === e.annees"
      :data-annees="e.annees"
      class="rounded-2xl border-2 px-3 py-4 text-center transition duration-200"
      :class="annees === e.annees
        ? 'border-ink bg-ink text-white shadow-card'
        : 'border-line bg-paper text-ink hover:border-gray-300'"
      @click="annees = e.annees"
    >
      <span class="block font-heading font-semibold text-lg leading-none">{{ pluriel(e.annees, 'an', 'ans') }}</span>
      <span class="mt-2 block text-xs" :class="annees === e.annees ? 'text-white/70' : 'text-ink-muted'">
        {{ e.remise ? `-${pourcent(e.remise)} sur l’abonnement` : 'Plein tarif' }}
      </span>
    </button>
  </div>
</template>
