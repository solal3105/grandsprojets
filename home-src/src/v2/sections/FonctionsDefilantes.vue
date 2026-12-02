<template>
  <!-- L'étendue de la suite, en une seule bande : chaque fonction porte la
       couleur de son module. Deux rangées qui défilent en sens contraire. -->
  <section class="overflow-hidden pb-24 sm:pb-32" aria-label="Les fonctions de la suite">
    <div class="bord-fondu flex flex-col gap-3">
      <Marquee v-for="(rangee, i) in rangees" :key="i" :reverse="i === 1" duration="80s">
        <span
          v-for="f in rangee" :key="f.texte"
          class="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-[14px] text-ink-soft"
        >
          <span class="h-1.5 w-1.5 rounded-full" :class="f.couleur" />
          {{ f.texte }}
        </span>
      </Marquee>
    </div>
  </section>
</template>

<script setup>
import Marquee from '@/components/inspira/Marquee.vue'
import { modules } from '../data/modules.js'
import { fonctions } from '../data/vitrine.js'

// Les fonctions des cinq modules, alternées pour que deux voisines ne soient
// jamais du même module, puis réparties sur deux rangées.
const listes = modules.map((m) => fonctions[m.key].map((texte) => ({ texte, couleur: m.tone.socle })))
const melange = []
for (let i = 0; listes.some((l) => l[i]); i++) listes.forEach((l) => l[i] && melange.push(l[i]))
const rangees = [melange.filter((_, i) => i % 2 === 0), melange.filter((_, i) => i % 2 === 1)]
</script>

<style scoped>
.bord-fondu {
  -webkit-mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
}
</style>
