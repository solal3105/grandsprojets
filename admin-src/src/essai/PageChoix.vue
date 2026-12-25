<script setup>
import { ArrowRight01Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import ChoixCommune from './ChoixCommune.vue'
import FilmEssai from './FilmEssai.vue'
import IconeModule from '@/components/IconeModule.vue'
import MarqueEssai from './MarqueEssai.vue'
import TerritoiresCouverts from './TerritoiresCouverts.vue'
import { DEMANDE_DEMO, PRESENTATION } from './liens.js'
import * as mesure from './mesure.js'
import { visiteur } from './visiteur.js'

/* L'entrée de l'essai : la commune du visiteur d'abord, au centre de la page
 * (couverte ou non), ce qu'est l'assistant en une phrase, puis le film du
 * module et les territoires déjà couverts. Rien n'est créé ici : l'essai du
 * visiteur s'ouvre avec son premier territoire. */
const SOURCEES = 'Des réponses sourcées, lues sur la carte'
// Sur un stand, l'essai est déjà prolongé sans adresse : rien à confirmer (OffreEssai.vue, offre « stand »)
const POINTS = visiteur.stand
  ? ['Sans compte ni adresse à donner', SOURCEES]
  : ['Sans compte, quelques questions offertes', 'Dix fois plus en confirmant votre adresse e-mail', SOURCEES]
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
      <section class="flex flex-col items-center text-center">
        <p class="entree flex items-center gap-2 text-sm font-medium text-mod-diagnostic">
          <IconeModule module="diagnostic" class="size-8" />Essai gratuit de Diagnostic terrain
        </p>
        <h1 class="entree mt-5 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl lg:leading-[1.04]">Posez vos questions sur votre commune</h1>
        <p class="entree mt-5 max-w-2xl text-lg leading-8 text-pretty text-muted-foreground">
          L'assistant lit les données publiques de votre territoire : accidents, comptages, transports, population, équipements. Il répond le plus souvent en moins d'une minute, chiffres et carte à l'appui.
        </p>
        <div class="entree mt-9 w-full max-w-2xl text-left">
          <p id="choix-commune" class="mb-3 text-center text-[15px] font-medium">Commencez par le nom de votre commune</p>
          <ChoixCommune />
        </div>
        <ul class="entree mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2.5">
          <li v-for="p in POINTS" :key="p" class="flex items-center gap-2 text-sm text-muted-foreground">
            <Icone :icone="CheckmarkCircle02Icon" class="size-4 shrink-0 text-foreground/70" />{{ p }}
          </li>
        </ul>
      </section>

      <figure class="entree -mt-6 lg:-mt-10">
        <FilmEssai />
        <figcaption class="mt-3 text-center text-sm text-muted-foreground">L'assistant sur de vraies questions, à Grenoble, Villeurbanne, Besançon et Lyon.</figcaption>
      </figure>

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
.entree:nth-child(6) { animation-delay: 0.3s; }
@keyframes sortie-du-flou { from { opacity: 0; filter: blur(10px); transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .entree { animation: none; } }
</style>
