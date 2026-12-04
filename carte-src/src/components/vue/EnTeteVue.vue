<script setup>
import NumberTicker from '@/components/ui/number-ticker/NumberTicker.vue'

/* Le titre d'une vue : ce qu'elle montre, combien, et ses actions. Le trait
 * à la couleur du module dit dans quel module on est. */
defineProps({
  titre: { type: String, required: true },
  module: { type: String, required: true },
  nombre: { type: Number, default: null },
  unite: { type: String, default: '' },
})

const TRAITS = { carte: 'bg-module-carte', travaux: 'bg-module-travaux', participer: 'bg-module-participer' }
</script>

<template>
  <div class="flex items-end justify-between gap-3">
    <div class="min-w-0">
      <h2 class="flex items-center gap-2.5 font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">
        <span :class="['h-5 w-1 shrink-0 rounded-full', TRAITS[module]]" aria-hidden="true" />
        {{ titre }}
      </h2>
      <p v-if="nombre != null" class="mt-1 pl-3.5 text-[0.8125rem] text-muted-foreground tabular-nums">
        <NumberTicker :value="nombre" :decimal-places="0" :duration="900" class="font-medium tracking-normal text-foreground" />
        {{ unite }}
      </p>
    </div>
    <slot />
  </div>
</template>
