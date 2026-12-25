<template>
  <!-- La page des clients Hélios. Elle n'est ni dans le menu, ni dans le plan
       du site, ni dans les moteurs (routeur : noindex) : Hélios donne son
       adresse à ses clients. Même composition que les pages de modules, avec
       le co-marquage en ouverture et le module Travaux en direct, puisque
       c'est lui que ces clients retrouvent au quotidien. -->
  <div>
    <section class="relative overflow-hidden pt-28 pb-20 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[620px]" />
      <div class="conteneur relative">
        <div class="max-w-[820px] mx-auto text-center">
          <div class="flex items-center justify-center gap-5 mb-10">
            <img :src="`${base}img/logos/classic_color.png`" alt="Open Projets" class="h-9 w-auto" width="256" height="93" />
            <span class="text-gray-400 text-2xl font-light select-none" aria-hidden="true">&times;</span>
            <img :src="`${base}img/partners/helios-logo.png`" alt="Hélios" class="h-9 w-auto" />
          </div>

          <h1 class="titre-page">
            Vos chantiers sur le terrain, visibles par tous les habitants
          </h1>
          <p class="texte-intro mx-auto mt-7 max-w-[640px]">
            Vous suivez vos chantiers de marquage et de voirie dans Phaos. Avec Open Projets, partenaire
            d'Hélios, chaque intervention et chaque projet d'aménagement se retrouvent sur une carte
            publique que vos habitants consultent sans compte ni application.
          </p>

          <div class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Bouton href="mailto:commercial@helios-marquage.fr" taille="lg" fleche>Écrire au commercial Hélios</Bouton>
            <Bouton :to="{ hash: '#contact' }" variante="contour" taille="lg">Demander une démo</Bouton>
          </div>
        </div>

        <div class="mt-14 sm:mt-16 max-w-[1040px] mx-auto">
          <DemoLive module-key="travaux" />
        </div>
      </div>
    </section>

    <!-- Ce que l'outil ajoute à ce que la commune fait déjà -->
    <section class="py-20 sm:py-28 bg-white">
      <div class="conteneur">
        <h2 class="titre-section max-w-[720px]">
          Ce que vous faites déjà, et ce qu'Open Projets y ajoute
        </h2>
        <p class="mt-5 text-ink-soft text-base leading-relaxed max-w-[720px]">
          Les chantiers, les projets et les décisions existent déjà dans vos services. Ce qui manque,
          c'est une carte où les habitants les retrouvent.
        </p>

        <div class="mt-12 sm:mt-14 bg-white rounded-[22px] border border-line overflow-hidden">
          <div class="hidden md:grid grid-cols-2 bg-paper border-b border-line">
            <p class="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-ink-muted">Ce que vous faites déjà</p>
            <p class="px-8 py-4 text-legende font-medium text-mod-travaux border-l border-line">En plus avec Open Projets</p>
          </div>
          <div
            v-for="(pair, i) in pairs" :key="i"
            class="grid grid-cols-1 md:grid-cols-2 border-b border-line last:border-b-0"
          >
            <div class="px-6 sm:px-8 py-6 flex items-start gap-4">
              <Icone :icone="ArrowRight02Icon" class="w-3.5 h-3.5 text-gray-400 shrink-0 mt-1.5" />
              <div>
                <p class="md:hidden text-micro font-semibold uppercase tracking-wider text-ink-muted mb-1.5">Ce que vous faites déjà</p>
                <p class="font-semibold text-base text-ink">{{ pair.avant.titre }}</p>
                <p class="mt-1.5 text-sm text-ink-soft leading-relaxed">{{ pair.avant.texte }}</p>
              </div>
            </div>
            <div class="px-6 sm:px-8 py-6 flex items-start gap-4 bg-paper/60 md:border-l border-line">
              <Icone :icone="Tick02Icon" class="w-4 h-4 text-mod-travaux shrink-0 mt-1" />
              <div>
                <p class="md:hidden text-legende font-medium text-mod-travaux mb-1.5">En plus avec Open Projets</p>
                <p class="font-semibold text-base text-ink">{{ pair.apres.titre }}</p>
                <p class="mt-1.5 text-sm text-ink-soft leading-relaxed">{{ pair.apres.texte }}</p>
                <span class="inline-flex items-center mt-3 text-micro font-medium text-ink-muted bg-white border border-line px-2.5 py-0.5 rounded-full">{{ pair.module }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Trois usages, chacun montré par une capture de l'outil -->
    <section class="py-20 sm:py-28 bg-paper">
      <div class="conteneur">
        <h2 class="titre-section max-w-[720px]">
          Trois usages concrets pour vos services
        </h2>
        <div class="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          <article
            v-for="usage in usages" :key="usage.titre"
            class="bg-white rounded-[22px] border border-line overflow-hidden shadow-pill"
          >
            <img
              :src="`${base}img/helios/${usage.image}`" :alt="usage.alt"
              class="w-full aspect-[16/10] object-cover object-left-top" loading="lazy" width="960" height="600"
            />
            <div class="p-7">
              <span class="w-10 h-10 rounded-xl flex items-center justify-center" :class="usage.tone.bg">
                <Icone :icone="usage.icon" class="w-[18px] h-[18px]" :class="usage.tone.text" />
              </span>
              <h3 class="mt-5 font-heading font-semibold text-xl text-ink">{{ usage.titre }}</h3>
              <p class="mt-3 text-sm text-ink-soft leading-relaxed">{{ usage.texte }}</p>
              <ul class="mt-5 space-y-2.5">
                <li v-for="point in usage.points" :key="point" class="flex items-start gap-2.5">
                  <Icone :icone="Tick02Icon" class="w-4 h-4 shrink-0 mt-0.5" :class="usage.tone.text" />
                  <span class="text-sm text-ink-soft leading-relaxed">{{ point }}</span>
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Comment ça se passe -->
    <section class="py-20 sm:py-28 bg-white">
      <div class="conteneur">
        <h2 class="titre-section max-w-[720px]">
          Comment ça se passe
        </h2>
        <ol class="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          <li v-for="(etape, i) in etapes" :key="etape.titre" class="rounded-[22px] border border-line p-7">
            <span class="font-heading font-semibold text-4xl text-mod-travaux">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3 class="mt-4 font-heading font-semibold text-lg text-ink">{{ etape.titre }}</h3>
            <p class="mt-2 text-sm text-ink-soft leading-relaxed">{{ etape.texte }}</p>
          </li>
        </ol>
      </div>
    </section>

    <ContactBlock referrer="helios" />
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowRight02Icon, Building03Icon, Tick02Icon, TrafficConeIcon, UserGroupIcon } from '@hugeicons/core-free-icons'
import FondTrame from '@/components/FondTrame.vue'
import Bouton from '@/components/Bouton.vue'
import ContactBlock from '../components/ContactBlock.vue'
import DemoLive from '../components/showcases/DemoLive.vue'

const base = import.meta.env.BASE_URL

const pairs = [
  {
    avant: { titre: 'Un chantier démarre sur votre commune.', texte: "L'information reste dans les courriels entre services, et les riverains ne sont pas prévenus." },
    apres: { titre: 'Le chantier est localisé sur la carte, avec ses dates et son avancement.', texte: 'Les riverains ouvrent la carte et comprennent ce qui se passe dans leur rue.' },
    module: 'Travaux du quotidien',
  },
  {
    avant: { titre: 'Vous informez par des réunions et des comptes rendus en PDF.', texte: 'Les documents circulent mal, et les élus manquent de visuels concrets pour communiquer.' },
    apres: { titre: 'Chaque projet se voit en un clic, avec sa fiche et ses photos.', texte: 'Les élus partagent un lien unique en réunion publique et en comité.' },
    module: 'Carte des projets urbains',
  },
  {
    avant: { titre: 'Plusieurs services gèrent des projets en parallèle.', texte: "Sans vue d'ensemble, les doublons passent inaperçus." },
    apres: { titre: 'Tous les projets sont sur une carte unique, partagée entre services.', texte: 'Urbanisme, voirie, espaces verts : chacun publie et consulte les mêmes données.' },
    module: 'Gestion par service',
  },
  {
    avant: { titre: 'Les habitants appellent le standard pour savoir ce qui se passe.', texte: 'Le secrétariat passe du temps à répondre aux mêmes questions.' },
    apres: { titre: "L'information est accessible à toute heure, sans appeler.", texte: 'La carte se consulte sur mobile, sans inscription, avec une recherche par quartier.' },
    module: 'Information des habitants',
  },
  {
    avant: { titre: 'Les projets votés en conseil restent dans les archives.', texte: 'Rien ne montre publiquement les engagements tenus.' },
    apres: { titre: 'Les projets sont publiés dès que la décision est actée.', texte: "L'avancement des engagements du mandat est visible par tous." },
    module: 'Transparence',
  },
]

const usages = [
  {
    icon: TrafficConeIcon,
    tone: { text: 'text-mod-travaux', bg: 'bg-mod-travaux-soft' },
    image: 'suivi.webp',
    alt: "Un chantier ouvert sur la carte publique de l'espace de démonstration de la Métropole de Lyon : la réfection d'un trottoir rue Simone de Beauvoir, en cours du 12 octobre au 31 décembre 2026, et sa zone dessinée en orange.",
    titre: 'Le suivi de chantier',
    texte: 'Chaque intervention est localisée sur la carte, avec ses dates, sa zone et sa progression. Les riverains sont informés et vos services suivent l’avancement.',
    points: [
      'Les zones de chantier se dessinent sur la carte.',
      'La progression et les dates se mettent à jour depuis le terrain.',
      'Les dates de début et de fin sont visibles par tous.',
    ],
  },
  {
    icon: Building03Icon,
    tone: { text: 'text-mod-diagnostic', bg: 'bg-mod-diagnostic-soft' },
    image: 'services.webp',
    alt: "La page Carte de l'administration, sur l'espace de démonstration de la Métropole de Lyon : les 45 projets rangés par catégorie (Vélo, Urbanisme, Mobilité) et, à gauche, les modules de l'espace.",
    titre: 'La coordination entre services',
    texte: 'Urbanisme, voirie, espaces verts : tous vos services publient et consultent les mêmes projets, sans doublon ni courriel perdu.',
    points: [
      "Des rôles d'administrateur et de contributeur pour votre équipe.",
      'Des catégories propres à chaque service.',
      "Une vue d'ensemble de tout le territoire.",
    ],
  },
  {
    icon: UserGroupIcon,
    tone: { text: 'text-mod-participer', bg: 'bg-mod-participer-soft' },
    image: 'habitants.webp',
    alt: "La carte publique de l'espace de démonstration de la Métropole de Lyon : les 26 projets d'urbanisme en vignettes et sur la carte.",
    titre: "L'information des habitants",
    texte: 'La carte est publique, sans inscription, et se consulte sur mobile. Chaque habitant retrouve les projets de son quartier en quelques secondes.',
    points: [
      'Des filtres par catégorie et une recherche par mot.',
      'La géolocalisation, pour voir les projets autour de soi.',
      'Des fiches détaillées, avec photos et description.',
    ],
  },
]

const etapes = [
  { titre: 'Nous configurons votre espace', texte: 'Logo, couleurs, fond de carte : votre identité est appliquée en quelques clics, et la carte ressemble à votre collectivité.' },
  { titre: 'Vos équipes publient', texte: 'Dessiner une zone, remplir une fiche, ajouter une photo : aucune compétence technique n’est requise.' },
  { titre: 'Vos habitants consultent', texte: 'La carte est publique, sans inscription, accessible sur mobile. Chaque habitant voit les projets et les travaux de son quartier.' },
]
</script>
