<script setup>
import { ArrowRight01Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import ChoixCommune from './ChoixCommune.vue'
import MarqueEssai from './MarqueEssai.vue'
import TerritoiresCouverts from './TerritoiresCouverts.vue'
import { DEMANDE_DEMO, PRESENTATION } from './liens.js'
import * as mesure from './mesure.js'

/* L'entrée de l'essai : ce qu'est l'assistant en deux phrases, la commune du
 * visiteur (couverte ou non), une vraie réponse en capture, puis les
 * territoires déjà couverts. Rien n'est créé ici : l'essai du visiteur
 * s'ouvre avec son premier territoire. */
// Une capture servie par le site (home-src), prise sur l'espace de démonstration de la Métropole de Lyon
const CAPTURE = '/img/assistant/reponse.webp'
const POINTS = [
  'Sans compte : quelques questions offertes.',
  'Un essai dix fois plus long en confirmant votre adresse e-mail.',
  'Les réponses citent leurs sources et se lisent sur la carte.',
]
</script>

<template>
  <div class="min-h-svh bg-background">
    <header class="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/80 px-2.5 backdrop-blur-xl backdrop-saturate-150 md:px-4">
      <MarqueEssai />
      <div class="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="sm" as-child class="max-sm:hidden"><a :href="PRESENTATION">Découvrir le module</a></Button>
        <Button size="sm" as-child data-action="demo">
          <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('header')"><span class="max-sm:hidden">Demander une démonstration</span><span class="sm:hidden">Démonstration</span></a>
        </Button>
      </div>
    </header>

    <main class="mx-auto flex w-full max-w-6xl flex-col gap-20 px-5 pt-10 pb-24 sm:px-8 sm:pt-16 lg:gap-28 lg:pt-24">
      <section class="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16">
        <div class="flex min-w-0 flex-col gap-6">
          <p class="entree flex items-center gap-2 text-sm font-medium text-mod-diagnostic">
            <span class="size-1.5 rounded-full bg-mod-diagnostic" aria-hidden="true" />Essai gratuit de Diagnostic terrain
          </p>
          <h1 class="entree font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">Posez vos questions sur votre commune</h1>
          <p class="entree max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
            L'assistant lit les données publiques de votre territoire : accidents, comptages, transports, population, équipements. Il vous répond le plus souvent en moins d'une minute, chiffres et carte à l'appui.
          </p>
          <ChoixCommune class="entree mt-2" />
          <ul class="entree flex flex-col gap-2.5">
            <li v-for="p in POINTS" :key="p" class="flex items-start gap-2.5 text-[15px] text-pretty text-muted-foreground">
              <Icone :icone="CheckmarkCircle02Icon" class="mt-0.5 size-4 shrink-0 text-foreground/70" />{{ p }}
            </li>
          </ul>
        </div>

        <figure class="entree relative max-lg:hidden">
          <div class="overflow-hidden rounded-[28px] bg-muted ring-1 ring-foreground/8 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
            <img
              :src="CAPTURE" width="1800" height="1125" class="block h-auto w-full" loading="eager"
              alt="Une réponse de l'assistant sur la Métropole de Lyon : à la question sur les quartiers où la part de ménages sans voiture est la plus forte, il répond Moncey, compare les quartiers en barres et les numérote sur la carte."
            >
          </div>
          <figcaption class="mt-3 text-sm text-muted-foreground">Une vraie réponse, sur la Métropole de Lyon.</figcaption>
        </figure>
      </section>

      <TerritoiresCouverts />

      <section class="flex flex-col items-start gap-5 rounded-[32px] bg-muted/50 p-7 sm:flex-row sm:items-center sm:p-10">
        <div class="flex flex-1 flex-col gap-1.5">
          <h2 class="font-heading text-xl font-semibold tracking-tight sm:text-2xl">L'assistant sur les données de votre collectivité</h2>
          <p class="text-[15px] text-pretty text-muted-foreground">Dans Open Projets, il lit aussi vos fichiers, vos signalements et vos travaux en cours. Nous vous le montrons sur votre territoire.</p>
        </div>
        <Button size="lg" as-child>
          <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('footer')">Demander une démonstration<Icone :icone="ArrowRight01Icon" data-icon="inline-end" /></a>
        </Button>
      </section>
    </main>
  </div>
</template>

<style scoped>
/* L'entrée de la page : chaque bloc sort du flou à son tour (le geste de l'accueil des questions). */
.entree { animation: sortie-du-flou 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
.entree:nth-child(2) { animation-delay: 0.06s; }
.entree:nth-child(3) { animation-delay: 0.12s; }
.entree:nth-child(4) { animation-delay: 0.18s; }
.entree:nth-child(5) { animation-delay: 0.24s; }
@keyframes sortie-du-flou { from { opacity: 0; filter: blur(10px); transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .entree { animation: none; } }
</style>
