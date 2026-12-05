<script setup>
import { Motion } from 'motion-v'
import NumberTicker from '@/components/ui/number-ticker/NumberTicker.vue'
import { useSansAnimation } from '@/composables/ecran.js'

/* Le titre d'une vue : ce qu'elle montre, combien, et ses actions. Le titre
 * sort du flou à l'arrivée ; l'onglet du module dit déjà où l'on est. */
defineProps({
  titre: { type: String, required: true },
  nombre: { type: Number, default: null },
  unite: { type: String, default: '' },
})

const sansAnimation = useSansAnimation()
const SORTIE = [0.16, 1, 0.3, 1]
</script>

<template>
  <div class="flex items-end justify-between gap-3">
    <div class="min-w-0">
      <h2 class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">
        <Motion
          as="span"
          :initial="sansAnimation ? false : { opacity: 0, x: -6, filter: 'blur(6px)' }"
          :animate="{ opacity: 1, x: 0, filter: 'blur(0px)' }"
          :transition="{ duration: 0.5, ease: SORTIE, delay: 0.05 }"
        >
          {{ titre }}
        </Motion>
      </h2>
      <p v-if="nombre != null" class="mt-1 text-[0.8125rem] text-muted-foreground tabular-nums">
        <NumberTicker :value="nombre" :decimal-places="0" :duration="900" class="font-medium tracking-normal text-foreground" />
        {{ unite }}
      </p>
    </div>
    <slot />
  </div>
</template>
