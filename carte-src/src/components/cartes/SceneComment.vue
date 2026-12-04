<script setup>
import { Motion } from 'motion-v'
import { useEntree } from '@/composables/entree.js'
import { ETAPES_CONSTRUCTION, REGLE_CONSTRUCTION } from '@/lib/cartes/textes.js'

/* Comment la carte se construit, sur le stand : trois temps, une vraie
 * suite, donc numérotée, et la règle qui les tient. */
const entree = useEntree({ pas: 0.12, depart: 0.1 })
</script>

<template>
  <div class="flex h-full w-full flex-col justify-center">
    <Motion as="h2" v-bind="entree(0)" class="text-[clamp(2.25rem,min(4.6vw,8vh),6rem)] leading-none font-semibold tracking-[-0.04em] text-balance bas:text-[clamp(1.75rem,7vh,2.5rem)]">
      Comment la carte se construit
    </Motion>
    <ol class="mt-[5vh] grid gap-[3vh] landscape:grid-cols-3 landscape:gap-[3vw] bas:mt-[3vh]">
      <Motion v-for="(e, i) in ETAPES_CONSTRUCTION" :key="e.titre" as="li" v-bind="entree(i + 1)" class="grid grid-cols-[auto_1fr] content-start gap-x-[1.4vw] landscape:grid-cols-1">
        <span class="text-[clamp(3rem,6vw,7.5rem)] leading-[0.85] font-semibold tracking-[-0.05em] text-foreground/50 tabular-nums bas:text-[2.25rem]" aria-hidden="true">{{ i + 1 }}</span>
        <div class="landscape:mt-[2.4vh] bas:mt-[1.4vh]">
          <p class="text-[clamp(1.25rem,1.8vw,2.25rem)] leading-tight font-semibold tracking-tight">{{ e.titre }}</p>
          <p class="mt-[1vh] text-[clamp(1rem,1.25vw,1.5rem)] leading-snug text-pretty text-foreground/80">{{ e.texte }}</p>
        </div>
      </Motion>
    </ol>
    <Motion as="p" v-bind="entree(4)" class="mt-[5vh] max-w-[70ch] bas:hidden text-[clamp(0.9375rem,1.05vw,1.25rem)] leading-relaxed text-pretty text-foreground/70">
      {{ REGLE_CONSTRUCTION }}
    </Motion>
  </div>
</template>
