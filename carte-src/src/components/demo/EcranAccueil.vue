<script setup>
import { Motion } from 'motion-v'
import { computed } from 'vue'
import { FlipWords } from '@/components/ui/flip-words'
import { NumberTicker } from '@/components/ui/number-ticker'
import { useEntree } from '@/composables/entree.js'
import { deLaCommune } from '@admin/texte.js'
import ChampCommune from './ChampCommune.vue'

/* L'accueil : la promesse, le champ, et la preuve que d'autres communes ont
 * déjà leur carte (les vraies, allumées sur le globe derrière). */
const props = defineProps({
  catalogue: { type: Object, default: null },
  initial: { type: String, default: '' },
  focusAuDepart: { type: Boolean, default: true },
})
defineEmits(['retenir', 'choisir'])

const entree = useEntree({ pas: 0.1, depart: 0.15 })

// Des communes qui ont déjà leur carte, mélangées à chaque visite
const exemples = computed(() => (props.catalogue?.villes || [])
  .filter((v) => v.vitrine && deLaCommune(v.nom).join('').length <= 18)
  .map((v) => v.nom)
  .sort(() => Math.random() - 0.5)
  .slice(0, 12))
// La question tourne avec sa préposition : « du Mans », « d’Annecy », « de La Rochelle »
const tournants = computed(() => ['de votre commune', ...exemples.value.map((nom) => deLaCommune(nom).join(''))])
const totaux = computed(() => props.catalogue?.totaux)
</script>

<template>
  <section class="relative z-10 mx-auto flex min-h-dvh w-full max-w-4xl flex-col items-center justify-center px-5 pt-24 pb-20 text-center sm:px-8">
    <Motion as="h1" v-bind="entree(0)" class="text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl">
      Et si la carte des projets
      <span class="block min-h-[1.1em]">
        <FlipWords
          v-if="exemples.length"
          :key="exemples.join()"
          :words="tournants"
          :duration="2600"
          class="text-mod-carte"
        />
        <span v-else class="text-mod-carte">de votre commune</span>
      </span>
      existait ?
    </Motion>
    <Motion as="p" v-bind="entree(1)" class="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">
      Tapez son nom. En quelques minutes, nous recensons ses projets sur le web public et sa carte se construit sous vos yeux.
    </Motion>
    <Motion as="div" v-bind="entree(2, { flou: false })" class="relative z-20 mt-10 w-full max-w-2xl text-left">
      <ChampCommune :exemples="exemples" :initial="initial" :focus-au-depart="focusAuDepart" @retenir="$emit('retenir', $event)" @choisir="$emit('choisir', $event)" />
    </Motion>
    <Motion
      v-if="totaux?.communes"
      as="p"
      v-bind="entree(3)"
      class="mt-10 text-sm text-muted-foreground sm:text-base"
    >
      <NumberTicker :value="totaux.communes" :decimal-places="0" :duration="1600" class="font-semibold tracking-wider text-foreground" />
      communes ont déjà la leur, avec
      <NumberTicker :value="totaux.projets" :decimal-places="0" :duration="2000" class="font-semibold tracking-wider text-foreground" />
      projets situés.
    </Motion>
  </section>
</template>
