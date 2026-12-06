<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Alert02Icon, ArrowUpRight01Icon, Database02Icon, RefreshIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Icone from '@/components/Icone.vue'
import { adresses } from './adresses.js'
import { heure, hoteDe } from './flux.js'
import { store } from '@/lib/store.js'
import { pluriel } from '@/lib/nombres.js'

/* La source des chantiers quand la carte publique lit un flux open data, en
 * une bande : de quel service il vient, combien de chantiers il donne à
 * l'instant et quand il a été lu. Un flux qui ne répond pas est dit, avec sa
 * conséquence pour la carte publique, et peut être relu. */
const props = defineProps({
  url: { type: String, required: true },
  lu: { type: Date, default: null },
  erreur: { type: String, default: '' },
  chargement: { type: Boolean, default: false },
  nombre: { type: Number, default: 0 },
})
defineEmits(['relire'])
const router = useRouter()

const hote = computed(() => hoteDe(props.url) || 'Adresse du flux')
</script>

<template>
  <section
    id="tw-flux"
    aria-labelledby="tw-flux-titre"
    :class="['flex flex-col gap-4 rounded-4xl p-4 ring-1 sm:flex-row sm:items-center sm:gap-5 sm:px-5', erreur ? 'bg-destructive/5 ring-destructive/15' : 'bg-card shadow-sm ring-foreground/5 dark:ring-foreground/10']"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3.5">
      <span :class="['flex size-11 shrink-0 items-center justify-center rounded-2xl', erreur ? 'bg-destructive/10 text-destructive' : 'bg-mod-travaux/10 text-mod-travaux']" aria-hidden="true">
        <Icone :icone="erreur ? Alert02Icon : Database02Icon" />
      </span>
      <div class="min-w-0" aria-live="polite">
        <h2 id="tw-flux-titre" class="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold">
          Flux open data
          <a :href="url" target="_blank" rel="noopener noreferrer" class="inline-flex max-w-full items-center gap-0.5 truncate font-normal text-muted-foreground hover:text-foreground hover:underline" :title="url">
            {{ hote }} <Icone :icone="ArrowUpRight01Icon" class="size-3.5 shrink-0" />
          </a>
        </h2>
        <Skeleton v-if="chargement" class="mt-1.5 h-4 w-56" />
        <p v-else-if="erreur" class="mt-0.5 text-sm text-pretty">Le flux ne s'est pas lu : {{ erreur }}. Tant qu'il ne répond pas, la carte publique n'affiche aucun chantier.</p>
        <p v-else-if="lu" id="tw-flux-compte" class="mt-0.5 text-sm text-pretty text-muted-foreground">
          <span class="font-medium text-foreground tabular-nums">{{ pluriel(nombre, 'chantier lu', 'chantiers lus') }}</span> à {{ heure(lu) }}. La carte publique le relit à chaque visite, sans saisie de votre part.
        </p>
      </div>
    </div>
    <div class="flex shrink-0 flex-wrap gap-2">
      <Button v-if="erreur" variant="outline" size="sm" @click="$emit('relire')"><Icone :icone="RefreshIcon" /> Réessayer</Button>
      <Button v-if="store.isAdmin" variant="ghost" size="sm" @click="router.replace(adresses.reglages)">Changer de source</Button>
    </div>
  </section>
</template>
