<script setup>
import { Motion } from 'motion-v'
import { computed } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { deLaCommune } from '@admin/texte.js'

/* Trois tirages photo des projets d'une commune, jetés sur la table : ils
 * arrivent l'un après l'autre et se posent chacun avec son angle. Toucher un
 * tirage ouvre la carte de la commune. */
const props = defineProps({ ville: { type: Object, required: true } })
const emit = defineEmits(['ouvrir'])
const sansAnimation = useSansAnimation()

const tirages = computed(() => props.ville.fiches.filter((f) => f.image).slice(0, 3))
// La place et l'angle de chaque tirage : le troisième, devant, porte le regard
const POSES = [
  { classe: 'left-0 top-[6%] z-10', angle: -5 },
  { classe: 'right-0 top-0 z-0', angle: 4 },
  { classe: 'bottom-0 left-[19%] z-20', angle: -1.5 },
]
const arrivee = (i) => (sansAnimation.value ? { animate: { rotate: POSES[i].angle } } : {
  initial: { opacity: 0, y: 90, rotate: POSES[i].angle * 3, scale: 0.86 },
  animate: { opacity: 1, y: 0, rotate: POSES[i].angle, scale: 1 },
  transition: { type: 'spring', stiffness: 120, damping: 17, delay: 0.25 + i * 0.14 },
})
</script>

<template>
  <!-- La table : la plus grande qui tient dans la place donnée (requête de conteneur) -->
  <div class="relative aspect-[1.12] w-[min(100cqw,112cqh)]">
    <Motion
      v-for="(f, i) in tirages"
      :key="f.image"
      as="button"
      type="button"
      class="tirage absolute w-[60%] cursor-pointer rounded-[1.1rem] bg-white p-[2.2%] pb-0 text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60"
      :class="POSES[i].classe"
      v-bind="arrivee(i)"
      :aria-label="`${f.titre}, ouvrir la carte ${deLaCommune(ville.nom).join('')}`"
      @click="emit('ouvrir')"
    >
      <span class="block aspect-[1.6] overflow-hidden rounded-[0.8rem] bg-neutral-200">
        <img :src="f.image" alt="" decoding="async" class="size-full object-cover">
      </span>
      <span class="line-clamp-2 block px-1 pt-[0.6em] pb-[0.75em] text-[clamp(0.875rem,1.15vw,1.375rem)] leading-snug font-semibold tracking-tight text-neutral-900">
        {{ f.titre }}
      </span>
    </Motion>
  </div>
</template>

<style scoped>
.tirage { box-shadow: 0 40px 80px -24px rgb(0 0 0 / 0.65), 0 12px 28px -12px rgb(0 0 0 / 0.45); }
</style>
