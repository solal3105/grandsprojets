<script setup>
import { computed } from 'vue'
import { ArrowRight01Icon, Delete02Icon, Pdf01Icon, RepeatIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Icone from '@/components/Icone.vue'
import { questionsDeZone } from '../lib/territoire.js'
import { nombre } from '@/lib/nombres.js'
import Flottant from './Flottant.vue'

/* La zone tracée sur la carte d'accueil : ce qu'elle couvre et ce qu'elle
 * contient, calculé par le moteur sans modèle, des questions à poser sur elle
 * et le rapport de diagnostic qui la décrit. La question suivante porte sur
 * elle tant qu'on ne l'efface pas. */
const props = defineProps({
  zone: { type: Object, required: true }, // { geometry, label, chiffres, attente, erreur, definitive }
  territoire: { type: Object, default: null },
})
const emit = defineEmits(['question', 'reessayer', 'effacer'])

const d = computed(() => props.zone.chiffres)
const titre = computed(() => {
  if (props.zone.erreur) return 'Je n\'ai pas pu mesurer cette zone.'
  if (!d.value) return 'Je mesure votre zone.'
  const surface = `${nombre(d.value.area_km2, 2)} km²`, communes = d.value.communes || []
  if (!communes.length) return `Votre zone couvre ${surface}.`
  return `Votre zone couvre ${surface} ${communes.length === 1 ? `à ${communes[0]}` : `sur ${nombre(communes.length)} communes`}.`
})
const questions = computed(() => (d.value ? questionsDeZone(d.value, props.territoire) : []))
</script>

<template>
  <Flottant class="flex w-80 max-w-full flex-col overflow-hidden" data-panneau-zone>
    <div class="flex min-h-0 flex-col gap-4 overflow-y-auto p-4">
      <div>
        <p class="text-xs text-muted-foreground">{{ zone.label }}</p>
        <h2 class="mt-0.5 font-heading text-base leading-snug font-semibold text-balance">{{ titre }}</h2>
      </div>
      <p v-if="zone.erreur" class="text-pretty text-muted-foreground">{{ zone.erreur }}</p>
      <div v-else class="grid grid-cols-2 gap-2">
        <template v-if="d">
          <div v-for="t in d.tiles" :key="t.t" class="rounded-2xl bg-muted/70 px-3 py-2.5">
            <p class="text-lg leading-tight font-semibold tabular-nums">{{ t.v }}</p>
            <p class="mt-0.5 text-xs leading-4 text-pretty text-muted-foreground">{{ t.t }}</p>
          </div>
        </template>
        <Skeleton v-for="i in (d ? 0 : 6)" v-else :key="i" class="h-16 rounded-2xl" />
      </div>
      <p v-if="d?.sources?.length" class="text-xs leading-5 text-pretty text-muted-foreground">Sources : {{ d.sources.join(', ') }}.</p>

      <nav v-if="questions.length" aria-labelledby="titre-questions-zone" class="flex flex-col">
        <p id="titre-questions-zone" class="mb-1 font-medium">Questions sur cette zone</p>
        <button
          v-for="q in questions" :key="q" type="button" data-question-zone
          class="group/q flex items-center gap-3 border-b py-2 text-left text-muted-foreground transition-colors last:border-b-0 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
          @click="emit('question', q)"
        >
          <span class="flex-1 text-pretty">{{ q }}</span>
          <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 transition-transform group-hover/q:translate-x-0.5" />
        </button>
      </nav>
    </div>

    <div class="flex flex-col gap-1 border-t p-3">
      <template v-if="d">
        <Button class="w-full" data-action="rapport-zone" @click="emit('question', 'Rédige le rapport de diagnostic de cette zone.', { rapport: true })">
          <Icone :icone="Pdf01Icon" data-icon="inline-start" />Rédiger le rapport de la zone
        </Button>
        <p class="px-1 pb-1 text-xs leading-5 text-pretty text-muted-foreground">Habitants, logement, déplacements, transports, vélo et marche, sécurité routière, commerces et avis des usagers, avec une carte par partie, puis les enjeux et des pistes d'action. Comptez environ deux minutes.</p>
      </template>
      <Button v-if="zone.erreur && !zone.definitive" variant="outline" class="w-full" @click="emit('reessayer')"><Icone :icone="RepeatIcon" data-icon="inline-start" />Réessayer</Button>
      <Button variant="ghost" size="sm" class="self-start" data-action="effacer-zone" @click="emit('effacer')"><Icone :icone="Delete02Icon" data-icon="inline-start" />Effacer la zone</Button>
    </div>
  </Flottant>
</template>
