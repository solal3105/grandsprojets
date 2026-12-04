<script setup>
import { Motion } from 'motion-v'
import { computed } from 'vue'

/* La grande année derrière la carte postale, en compteur mécanique : chaque
 * chiffre est une colonne de 0 à 9 qui roule jusqu'au sien, les milliers
 * d'abord, les unités en dernier. Passer de 1957 à 2022 fait tourner tout le
 * compteur ; de 2013 à 2022, seules les deux dernières colonnes bougent.
 * Décorative : l'époque choisie se lit sur la frise. */
const props = defineProps({
  annee: { type: Number, required: true },
  sansAnimation: { type: Boolean, default: false },
})

const CHIFFRES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const colonnes = computed(() => String(props.annee).split('').map(Number))
</script>

<template>
  <span class="inline-flex leading-none tabular-nums" aria-hidden="true">
    <span v-for="(chiffre, rang) in colonnes" :key="rang" class="relative h-[1em] w-[0.62em] overflow-hidden">
      <Motion
        as="span"
        class="absolute inset-x-0 top-0 flex flex-col items-center"
        :initial="false"
        :animate="{ y: `${-chiffre * 10}%` }"
        :transition="sansAnimation ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 16, mass: 1, delay: rang * 0.07 }"
      >
        <span v-for="c in CHIFFRES" :key="c" class="h-[1em]">{{ c }}</span>
      </Motion>
    </span>
  </span>
</template>
