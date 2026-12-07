<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight01Icon, Refresh01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Icone from '@/components/Icone.vue'
import { nombre, pluriel } from '@/lib/nombres.js'
import * as mesure from './mesure.js'
import { couverts, etatCouverts, lireCouverts } from './territoires.js'

/* Les territoires que couvre l'assistant, rangés par département : chacun
 * ouvre l'essai. */
const router = useRouter()
lireCouverts()
const total = computed(() => couverts.value.reduce((n, d) => n + d.territoires.length, 0))
const resume = computed(() => `${pluriel(total.value, 'territoire', 'territoires')} dans ${pluriel(couverts.value.length, 'département', 'départements')}. Choisissez-en un pour commencer.`)

function ouvrir(t) {
  mesure.territoireChoisi(t.ville, 'list')
  router.push({ name: 'essai', params: { territoire: t.ville } })
}
</script>

<template>
  <section class="flex flex-col gap-8" aria-labelledby="titre-couverts" data-couverts>
    <div class="flex flex-col gap-2">
      <h2 id="titre-couverts" class="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Les territoires déjà couverts</h2>
      <p v-if="etatCouverts === 'pret'" class="text-[15px] text-pretty text-muted-foreground">{{ resume }}</p>
    </div>

    <div v-if="etatCouverts === 'lecture'" class="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Lecture des territoires">
      <div v-for="n in 6" :key="n" class="flex flex-col gap-3">
        <Skeleton class="h-4 w-24" /><Skeleton class="h-5 w-full" /><Skeleton class="h-5 w-4/5" />
      </div>
    </div>

    <div v-else-if="etatCouverts === 'erreur'" class="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      La liste des territoires n'a pas pu être lue.
      <Button variant="outline" size="sm" @click="lireCouverts"><Icone :icone="Refresh01Icon" data-icon="inline-start" />Réessayer</Button>
    </div>

    <!-- En colonnes de journal : un département long ne laisse pas de trou sous les courts -->
    <div v-else class="gap-x-12 sm:columns-2 lg:columns-3">
      <div v-for="d in couverts" :key="d.code" class="mb-10 flex break-inside-avoid flex-col">
        <h3 class="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-muted-foreground">
          {{ d.nom }}<span class="text-xs font-normal tabular-nums">{{ nombre(d.territoires.length) }}</span>
        </h3>
        <ul class="flex flex-col">
          <li v-for="t in d.territoires" :key="t.ville">
            <button
              type="button" :data-territoire="t.ville"
              class="group/territoire flex w-full items-center gap-3 border-b py-2.5 text-left text-[15px] text-foreground/85 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
              @click="ouvrir(t)"
            >
              <span class="flex-1 text-pretty">{{ t.nom }}</span>
              <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 text-muted-foreground transition-transform group-hover/territoire:translate-x-0.5" />
            </button>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
