<script setup>
import { Motion } from 'motion-v'
import { NumberTicker } from '@/components/ui/number-ticker'
import { useEntree } from '@/composables/entree.js'

/* L'accueil du stand, l'écran auquel tout revient : la promesse, et la
 * preuve, comptée à chaque retour (les communes, allumées sur la France
 * derrière, et leurs projets). */
defineProps({ totaux: { type: Object, default: null } })
const entree = useEntree({ pas: 0.1, depart: 0.1 })

const CHIFFRES = [
  { cle: 'communes', libelle: 'communes ont déjà leur carte' },
  { cle: 'projets', libelle: 'projets situés sur ces cartes' },
  { cle: 'illustrees', libelle: 'avec leur photo' },
]
</script>

<template>
  <div class="flex h-full w-full flex-col justify-center portrait:justify-end landscape:max-w-[min(52vw,58rem)]">
    <Motion as="h1" v-bind="entree(0)" data-ciel-evite class="titre font-semibold">
      Voyez la carte des projets de votre commune
    </Motion>
    <Motion as="p" v-bind="entree(1)" data-ciel-evite class="mt-[2.6vh] max-w-[40ch] text-[clamp(1.125rem,1.6vw,2rem)] leading-snug text-pretty text-foreground/85">
      Tapez son nom. Nous lisons son site, la presse locale et les marchés publics, et sa carte se construit sous vos yeux, projet par projet.
    </Motion>
    <Motion v-if="totaux?.communes" as="dl" v-bind="entree(2)" data-ciel-evite class="mt-[4.5vh] bas:mt-[2.5vh] grid max-w-[46rem] grid-cols-3 gap-[2vw]">
      <div v-for="c in CHIFFRES" :key="c.cle" class="flex flex-col-reverse justify-end">
        <dt class="mt-[0.6vh] text-[clamp(0.875rem,1.05vw,1.25rem)] leading-snug text-foreground/70">{{ c.libelle }}</dt>
        <dd class="text-[clamp(2rem,4vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">
          <NumberTicker :value="totaux[c.cle]" :decimal-places="0" :duration="1600" class="tracking-wider" />
        </dd>
      </div>
    </Motion>
  </div>
</template>

<style scoped>
.titre {
  font-size: clamp(2.75rem, min(6vw, 10.5vh), 8.5rem);
  line-height: 0.98;
  letter-spacing: -0.04em;
  text-wrap: balance;
}
@media (orientation: landscape) and (max-height: 600px) {
  .titre { font-size: clamp(2.25rem, min(6vw, 9vh), 8.5rem); }
}
@media (orientation: portrait) {
  .titre { font-size: clamp(2.75rem, min(9vw, 6vh), 7rem); }
}
</style>
