<script setup>
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import NumberTicker from '@/components/inspira/NumberTicker.vue'

/* Un chiffre clé en tête d'écran : il monte jusqu'à sa valeur, et un halo
 * de la couleur du module suit le pointeur. */
defineProps({
  valeur: { type: Number, required: true },
  libelle: { type: String, required: true },
  icone: { type: [Object, Function], default: null },
  ton: { type: String, default: 'text-ink dark:text-white' },
  halo: { type: String, default: 'rgba(0,0,0,0.05)' },
})
</script>

<template>
  <CardSpotlight :gradient-color="halo" :gradient-size="220" class="rounded-2xl border border-line bg-white p-3.5 dark:border-white/10 dark:bg-nuit-carte sm:p-5">
    <component :is="icone" v-if="icone" class="h-4 w-4" :class="ton" aria-hidden="true" />
    <p class="mt-3 font-heading text-[28px] font-semibold leading-none tracking-titre sm:text-[34px]" :class="ton">
      <NumberTicker :value="valeur" :duration="900" />
    </p>
    <p class="mt-1.5 text-[12px] leading-snug text-ink-muted dark:text-white/60 sm:text-[13px]">{{ libelle }}</p>
  </CardSpotlight>
</template>
