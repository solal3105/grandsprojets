<script setup>
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { nombre } from '@/lib/nombres.js'

/* Ce qui distingue le territoire de ceux de sa taille en France, avant toute question : le moteur choisit les mesures
 * (faitsDistinctifs), écrit ce qu'elles disent et la question que chacune ouvre. La page les montre, chacune avec la
 * place du territoire parmi les autres : la bande foncée est la moitié centrale des rangs. */
defineProps({ faits: { type: Array, required: true }, nom: { type: String, required: true } })
defineEmits(['choisir'])

const valeur = (f, v) => [nombre(v, 2), f.unite].filter(Boolean).join(' ')
const rang = (f) => ({ left: `${((f.sur - f.rang + 0.5) / f.sur) * 100}%` })
</script>

<template>
  <section class="flex flex-col gap-3" aria-labelledby="titre-faits">
    <div>
      <h3 id="titre-faits" class="text-sm font-medium">Ce qui distingue {{ nom }}</h3>
      <p class="text-sm text-pretty text-muted-foreground">Face aux territoires de même taille en France. Un clic reprend la question proposée.</p>
    </div>
    <ul class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3">
      <li v-for="f in faits" :key="f.question" class="flex">
        <button
          type="button" data-fait
          class="group/fait flex w-full cursor-pointer flex-col gap-3 rounded-2xl border bg-card p-4 text-left transition-colors hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          @click="$emit('choisir', f)"
        >
          <span class="flex flex-col gap-1">
            <span class="font-heading text-3xl font-semibold tracking-tight tabular-nums">{{ valeur(f, f.valeur) }}</span>
            <span class="text-[15px] leading-snug text-pretty">{{ f.dit }}</span>
          </span>
          <span class="flex items-center gap-2.5 text-xs text-muted-foreground" aria-hidden="true">
            Bas
            <span class="relative h-2 flex-1 rounded-full bg-muted">
              <span class="absolute inset-y-0 left-1/4 w-1/2 bg-foreground/15" />
              <span class="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-card bg-foreground" :style="rang(f)" />
            </span>
            Haut
          </span>
          <span class="text-sm text-pretty text-muted-foreground">Médiane de {{ f.compares }} : {{ valeur(f, f.mediane) }}.<template v-if="f.comptes"> Ici, {{ f.comptes }}.</template></span>
          <span class="mt-auto flex items-start gap-2 border-t pt-3 text-sm">
            <span class="flex-1 text-pretty">{{ f.question }}</span>
            <Icone :icone="ArrowRight01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover/fait:translate-x-0.5" />
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>
