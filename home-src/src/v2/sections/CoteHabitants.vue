<template>
  <section class="overflow-hidden bg-paper py-24 sm:py-32">
    <div class="conteneur">
      <div class="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
        <BlurReveal class="max-w-[720px]" :delay="0.08">
          <p class="chapeau">Côté habitants</p>
          <h2 class="titre-section mt-4">
            Vos habitants vous lisent sur leur téléphone.
            <span class="titre-suite">Sans compte, sans application à installer.</span>
          </h2>
        </BlurReveal>
        <p class="texte max-w-[360px] lg:pb-2">
          Les captures ci-dessous viennent des espaces de démonstration de la Métropole de Lyon et de la
          Ville de Lyon, tels qu'un habitant les ouvre dans son navigateur.
        </p>
      </div>
    </div>

    <!-- Quatre écrans, quatre usages. Sur téléphone, ils défilent de côté. -->
    <div class="conteneur mt-14 sm:mt-16">
      <ul class="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-0">
        <li v-for="(e, i) in ecrans" :key="e.cle" class="w-[240px] shrink-0 snap-start lg:w-auto" :class="{ 'lg:translate-y-12': i % 2 === 1 }">
          <IphoneMockup :src="`${base}${mobiles[e.cle].src}`" :alt="mobiles[e.cle].alt" class="drop-shadow-telephone-doux" />
          <p class="mt-6 flex items-center gap-2 text-[13px] font-medium" :class="e.m.tone.text">
            <span class="h-1.5 w-1.5 rounded-full" :class="e.m.tone.socle" />
            {{ e.m.name }}
          </p>
          <p class="mt-2 text-[15px] leading-relaxed text-ink-soft">{{ e.legende }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import IphoneMockup from '@/components/inspira/IphoneMockup.vue'
import { moduleByKey } from '../data/modules.js'
import { mobiles } from '../data/vitrine.js'

const base = import.meta.env.BASE_URL

const ecrans = [
  { cle: 'carte', m: moduleByKey.carte, legende: 'Ils ouvrent une catégorie et parcourent vos projets en cartes illustrées.' },
  { cle: 'fiche', m: moduleByKey.carte, legende: 'Chaque projet a sa page, avec sa propre adresse, que les moteurs de recherche indexent.' },
  { cle: 'travaux', m: moduleByKey.travaux, legende: 'Ils remontent le temps avec un curseur et voient les chantiers ouverts à chaque date.' },
  { cle: 'participer', m: moduleByKey.participer, legende: 'Ils signalent un problème sans créer de compte, puis suivent ce que vous en avez fait.' },
]
</script>
