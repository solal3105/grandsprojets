<template>
  <div>
    <section class="relative overflow-hidden pt-28 pb-6 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[560px]" foyer="30% 0%" etendue="70% 70%" />
      <div class="conteneur relative">
        <BlurReveal ouverture class="max-w-[860px]" :delay="0.08">
          <h1 class="titre-page">
            Communiquer sur les projets de votre territoire.
            <span class="titre-suite">Des guides écrits pour les équipes des communes.</span>
          </h1>
          <p class="texte-intro mt-7 max-w-[640px]">
            Le plan de mandat, les travaux, l'information des riverains, les signalements : chaque
            guide rapporte des méthodes venues du terrain, et se lit sans jargon.
          </p>
        </BlurReveal>
      </div>
    </section>

    <!-- Pas d'apparition au défilement sur cette grille : treize cartes en
         colonne unique font une grille si haute que le seuil d'un observateur
         n'est jamais atteint sur téléphone, et la liste restait invisible. -->
    <section class="py-16 sm:py-20">
      <div class="conteneur">
        <ul class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <li v-for="(article, i) in articles" :key="article.slug">
            <RouterLink
              :to="`/ressources/${article.slug}`"
              class="group flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-white transition-colors hover:border-black/15"
            >
              <RessourceCouverture
                :titre="article.title" :slug="article.slug" :tag="article.tag"
                :teinte="teintePourArticle(article)" :rang="i"
                class="min-h-[210px]"
              />
              <div class="flex flex-1 flex-col p-6 sm:p-7">
                <p class="flex items-center gap-3 text-legende text-ink-muted">
                  <span>{{ dateLongue(article.date) }}</span>
                  <span v-if="article.readingTime">{{ article.readingTime }} min de lecture</span>
                </p>
                <p class="mt-3 line-clamp-3 text-petit leading-relaxed text-ink-soft">{{ article.description }}</p>
                <span class="mt-auto inline-flex items-center gap-1.5 pt-6 text-petit font-medium text-ink">
                  Lire le guide
                  <Icone :icone="ArrowRight02Icon" class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <DemoChoice />
    <ContactBlock />
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import FondTrame from '@/components/FondTrame.vue'
import RessourceCouverture from '@/components/RessourceCouverture.vue'
import { articles, teintePourArticle } from '@/data/ressources.js'
import { dateLongue } from '@admin/dates.js'
import DemoChoice from '../components/DemoChoice.vue'
import ContactBlock from '../components/ContactBlock.vue'
</script>
