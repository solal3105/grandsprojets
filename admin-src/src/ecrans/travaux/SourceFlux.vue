<script setup>
import { computed, inject } from 'vue'
import { Alert02Icon, ArrowUpRight01Icon, Database02Icon, RefreshIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Icone from '@/components/Icone.vue'
import MiniCarte from '@/components/MiniCarte.vue'
import { adresses } from './adresses.js'
import { heure, hoteDe } from './flux.js'

/* La source des chantiers quand la carte publique lit un flux open data : de
 * quel service il vient, combien de chantiers il donne à l'instant, et ces
 * chantiers sur la carte de l'espace. Un flux qui ne répond pas est dit, avec
 * sa conséquence pour la carte publique. */
const props = defineProps({
  url: { type: String, required: true },
  geo: { type: Object, default: null },
  lu: { type: Date, default: null },
  erreur: { type: String, default: '' },
  chargement: { type: Boolean, default: false },
  nombre: { type: Number, default: 0 },
  couleur: { type: String, default: '' },
})
defineEmits(['relire'])
const { store } = inject('contexte')
const naviguer = inject('naviguer')

const hote = computed(() => hoteDe(props.url) || 'Adresse du flux')
// La carte des chantiers, tant qu'il y en a à montrer ou qu'ils arrivent ; sans flux lisible, l'encadré se resserre
const avecCarte = computed(() => props.chargement || !!props.geo)
const carte = computed(() => (store.city ? `/ville/${encodeURIComponent(store.city)}/travaux` : null))
</script>

<template>
  <section id="tw-flux" aria-labelledby="tw-flux-titre" :class="['overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10', avecCarte && 'md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]']">
    <div class="flex flex-col gap-5 p-5 sm:p-6">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-module-travaux/10 text-module-travaux" aria-hidden="true">
          <Icone :icone="Database02Icon" />
        </span>
        <div class="min-w-0">
          <h2 id="tw-flux-titre" class="text-base font-semibold">Flux open data</h2>
          <p class="truncate text-sm text-muted-foreground" :title="url">{{ hote }}</p>
        </div>
      </div>

      <p class="text-sm text-pretty text-muted-foreground">La carte publique lit ses chantiers dans ce flux à chaque visite : ils suivent le service qui le publie, sans saisie.</p>

      <div aria-live="polite">
        <Skeleton v-if="chargement" class="h-12 w-56 rounded-2xl" />
        <div v-else-if="erreur" class="flex flex-col items-start gap-3 rounded-3xl bg-destructive/5 p-4 text-sm">
          <p class="flex items-start gap-2 text-pretty">
            <Icone :icone="Alert02Icon" class="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>Le flux ne s'est pas lu : {{ erreur }}. Tant qu'il ne répond pas, la carte publique n'affiche aucun chantier.</span>
          </p>
          <Button variant="outline" size="sm" @click="$emit('relire')"><Icone :icone="RefreshIcon" /> Réessayer</Button>
        </div>
        <p v-else-if="lu" id="tw-flux-compte" class="flex flex-wrap items-baseline gap-x-2">
          <span class="text-3xl font-semibold tracking-tight tabular-nums">{{ nombre.toLocaleString('fr-FR') }}</span> <span class="text-sm text-muted-foreground">{{ nombre > 1 ? 'chantiers lus' : 'chantier lu' }} à {{ heure(lu) }}</span>
        </p>
      </div>

      <div class="mt-auto flex flex-wrap gap-2">
        <Button v-if="carte" as="a" :href="carte" target="_blank" rel="noopener" variant="outline" size="sm">
          Voir sur la carte publique <Icone :icone="ArrowUpRight01Icon" />
        </Button>
        <Button as="a" :href="url" target="_blank" rel="noopener noreferrer" variant="ghost" size="sm">
          Ouvrir le flux <Icone :icone="ArrowUpRight01Icon" />
        </Button>
        <Button v-if="store.isAdmin" variant="ghost" size="sm" @click="naviguer(adresses.reglages, { remplacer: true })">Changer de source</Button>
      </div>
    </div>

    <div v-if="avecCarte" class="relative min-h-60 bg-muted md:min-h-72">
      <MiniCarte v-if="geo" :geojson="geo" :couleur="couleur" aplat etiquette="Les chantiers du flux sur la carte de l'espace" class="absolute inset-0 size-full" />
    </div>
  </section>
</template>
