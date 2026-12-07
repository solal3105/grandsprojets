<script setup>
import { computed, inject } from 'vue'
import { AlertCircleIcon, ArrowUpRight01Icon, CircleIcon, CloudServerIcon, Mail01Icon, MapPinpoint01Icon, RefreshIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { ilYA } from '@/lib/dates.js'
import * as api from '@/lib/api.js'
import { usePreparation } from './usePreparation.js'

/* Diagnostic terrain quand aucun territoire de l'assistant ne couvre l'espace.
 * Un super administrateur en prépare les données d'un geste : la préparation
 * tourne dans le cloud, et tous les administrateurs de l'espace la voient
 * avancer ici, étape par étape, jusqu'à ce que la page s'ouvre d'elle-même sur
 * l'assistant. Sans préparation possible, la page dit à qui écrire. Son
 * entrée (`etat-bloc`) est celle des autres états, posée par EtatDiagnostic. */
const props = defineProps({ nom: { type: String, required: true } })
const { territoire } = inject('diagnostic')
const { phase, preparation, peutLancer, envoi, erreur, lancer } = usePreparation(api, { relire: territoire.relire })

const ecrire = computed(() => `mailto:solal@vazy.app?subject=${encodeURIComponent(`Diagnostic terrain pour ${props.nom}`)}`)
const suivie = computed(() => ['attente', 'en_cours', 'en_ligne', 'echec'].includes(phase.value))

const TEXTES = computed(() => ({
  libre: {
    titre: `Les données de ${props.nom} ne sont pas encore prêtes`,
    texte: 'L\'assistant lit les données publiques du territoire : rues, accidents, transports, population, commerces. Celles de cet espace restent à préparer.',
    ensuite: peutLancer.value
      ? 'La préparation tourne dans le cloud et prend de 10 à 20 minutes. Vous pouvez quitter la page : elle s\'ouvrira sur l\'assistant une fois les données prêtes.'
      : 'Écrivez à Solal, il les prépare pour l\'espace. Cette page s\'ouvre ensuite sur l\'assistant, sans rien à régler de votre côté.',
  },
  attente: {
    titre: `Les données de ${props.nom} se préparent`,
    texte: 'La préparation attend une machine dans le cloud. Elle démarre dans un instant.',
    ensuite: 'Comptez de 10 à 20 minutes. Vous pouvez quitter la page : elle s\'ouvrira sur l\'assistant une fois les données prêtes.',
  },
  en_cours: {
    titre: `Les données de ${props.nom} se préparent`,
    texte: `L'assistant rassemble les données publiques du territoire. Préparation commencée ${ilYA(preparation.value?.debut)}.`,
    ensuite: 'Comptez de 10 à 20 minutes. Vous pouvez quitter la page : elle s\'ouvrira sur l\'assistant une fois les données prêtes.',
  },
  en_ligne: {
    titre: `Les données de ${props.nom} sont prêtes`,
    texte: 'L\'assistant se met en ligne avec elles. La page s\'ouvre sur lui dans un instant.',
    ensuite: 'Rien à faire de votre côté. Les autres administrateurs de l\'espace trouveront l\'assistant en ouvrant cette page.',
  },
  echec: {
    titre: `La préparation des données de ${props.nom} n'a pas abouti`,
    texte: 'Une source publique n\'a pas répondu, ou la préparation s\'est arrêtée en route. Rien n\'a changé pour les autres territoires.',
    ensuite: peutLancer.value
      ? 'Relancez la préparation. Si elle échoue de nouveau, le journal dit à quelle étape elle s\'arrête.'
      : 'Écrivez à Solal : il relance la préparation.',
  },
}[phase.value === 'lecture' ? 'libre' : phase.value]))

const ETAPES = computed(() => [
  { cle: 'declarer', titre: `Trouver le territoire de ${props.nom}`, texte: 'La commune et son intercommunalité.' },
  { cle: 'fabriquer', titre: 'Rassembler les données publiques', texte: 'OpenStreetMap, accidents, transports, population, commerces. C\'est l\'étape la plus longue.' },
  { cle: 'publier', titre: 'Mettre l\'assistant en ligne', texte: 'Il s\'ouvre alors pour tous les administrateurs de l\'espace.' },
])
// L'état de chaque étape ; la dernière attend aussi que le moteur propose le territoire.
const etatDe = (cle) => {
  if (cle === 'publier' && phase.value === 'en_ligne') return 'en_cours'
  return preparation.value?.etapes?.find((e) => e.cle === cle)?.etat || 'a_venir'
}
const ICONES = { fait: Tick02Icon, echec: AlertCircleIcon, a_venir: CircleIcon }
const LIBELLES = { fait: 'faite', en_cours: 'en cours', echec: 'arrêtée', a_venir: 'à venir' }
</script>

<template>
  <section data-etat="absent" :data-preparation="phase" class="etat-bloc mx-auto flex max-w-xl flex-col items-start gap-6 px-5 py-12 sm:px-8 lg:py-20" aria-labelledby="etat-absent" :aria-busy="phase === 'lecture'">
    <span class="flex size-12 items-center justify-center rounded-2xl bg-background text-foreground/80 shadow-sm ring-1 ring-foreground/8 [&_svg]:size-6" aria-hidden="true">
      <Icone :icone="suivie ? CloudServerIcon : MapPinpoint01Icon" />
    </span>
    <div class="flex flex-col gap-3" role="status" aria-live="polite">
      <h2 id="etat-absent" class="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{{ TEXTES.titre }}</h2>
      <p class="text-[15px] leading-7 text-pretty text-muted-foreground">{{ TEXTES.texte }}</p>
    </div>

    <!-- Les étapes de la préparation, telles que la machine les avance -->
    <ol v-if="suivie" class="flex w-full flex-col" aria-label="Étapes de la préparation">
      <li v-for="(e, i) in ETAPES" :key="e.cle" :data-etape="e.cle" :data-etat-etape="etatDe(e.cle)" class="relative flex gap-3.5 pb-5 last:pb-0">
        <span v-if="i < ETAPES.length - 1" class="absolute top-8 bottom-1 left-[0.9375rem] w-px bg-foreground/10" aria-hidden="true" />
        <span
          class="relative flex size-8 shrink-0 items-center justify-center rounded-full ring-1 [&_svg]:size-4"
          :class="{
            'bg-foreground text-background ring-foreground': etatDe(e.cle) === 'fait',
            'bg-background text-foreground ring-foreground/20': etatDe(e.cle) === 'en_cours',
            'bg-destructive/10 text-destructive ring-destructive/30': etatDe(e.cle) === 'echec',
            'bg-background text-muted-foreground/60 ring-foreground/10': etatDe(e.cle) === 'a_venir',
          }"
          aria-hidden="true"
        >
          <Spinner v-if="etatDe(e.cle) === 'en_cours'" class="size-4" />
          <Icone v-else :icone="ICONES[etatDe(e.cle)]" />
        </span>
        <span class="flex min-w-0 flex-col gap-0.5 pt-1">
          <span class="text-sm font-medium" :class="{ 'text-muted-foreground': etatDe(e.cle) === 'a_venir' }">
            {{ e.titre }}<span class="sr-only"> : étape {{ LIBELLES[etatDe(e.cle)] }}</span>
          </span>
          <span class="text-sm leading-6 text-pretty text-muted-foreground">{{ e.texte }}</span>
        </span>
      </li>
    </ol>

    <div class="w-full rounded-2xl bg-muted/50 px-4 py-3.5 ring-1 ring-foreground/6">
      <p class="text-sm font-medium">Et ensuite</p>
      <p class="mt-1 text-sm leading-6 text-pretty text-muted-foreground">{{ TEXTES.ensuite }}</p>
    </div>

    <div v-if="phase === 'lecture'" class="flex gap-2"><Skeleton class="h-9 w-56" /></div>
    <div v-else class="flex flex-col items-start gap-3">
      <div class="flex flex-wrap gap-2">
        <Button v-if="phase === 'libre' && peutLancer" data-action="preparer" :disabled="envoi" @click="lancer">
          <Spinner v-if="envoi" class="size-4" data-icon="inline-start" /><Icone v-else :icone="CloudServerIcon" data-icon="inline-start" />Préparer les données de {{ nom }}
        </Button>
        <Button v-else-if="phase === 'echec' && peutLancer" data-action="relancer" :disabled="envoi" @click="lancer">
          <Spinner v-if="envoi" class="size-4" data-icon="inline-start" /><Icone v-else :icone="RefreshIcon" data-icon="inline-start" />Relancer la préparation
        </Button>
        <Button v-else-if="(phase === 'libre' || phase === 'echec') && !peutLancer" as="a" :href="ecrire" data-action="ecrire">
          <Icone :icone="Mail01Icon" data-icon="inline-start" />Écrire à solal@vazy.app
        </Button>
        <Button v-if="peutLancer && preparation?.journal && phase !== 'libre'" as="a" :href="preparation.journal" target="_blank" rel="noopener" variant="outline" data-action="journal">
          Voir le journal de la préparation<Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" />
        </Button>
      </div>
      <p v-if="erreur" role="alert" class="text-sm text-destructive">{{ erreur }}</p>
    </div>
  </section>
</template>

