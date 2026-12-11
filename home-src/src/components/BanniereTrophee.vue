<script setup>
import Bouton from '@/components/Bouton.vue'
import FondTrame from '@/components/FondTrame.vue'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'
import Trophee3D from '@/components/Trophee3D.vue'

/* La bannière du Trophée idealCO, juste sous l'ouverture de l'accueil, une
 * seule fois sur le site, sur un fond d'encre, le seul où se pose le bloc de
 * marque d'idealCO (lettres blanches) : le trophée en verre en 3D (modèle
 * Blender rendu par three.js, qui oscille, suit le pointeur et se tourne au
 * doigt), l'année dans l'or de la statuette, la Communauté de communes avec
 * son logo. */

const BASE = import.meta.env.BASE_URL
</script>

<template>
  <section :id="t.ancre" class="relative overflow-hidden bg-ink py-16 text-white sm:py-24" aria-labelledby="trophee-titre">
    <FondTrame sombre class="inset-0" foyer="60% 50%" etendue="75% 95%" />

    <div class="conteneur relative grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-24">
      <Trophee3D
        :modele="`${BASE}${t.modele3d}`"
        :affiche="`${BASE}${t.affiche3d}`"
        description="Le trophée en verre des Trophées idealCO remis à Open Projets Chantiers"
        class="mx-auto w-[300px] sm:w-[360px] lg:w-[440px]"
      />

      <BlurReveal :delay="0.08">
        <img
          :src="`${BASE}${t.blocMarque}`"
          alt="Les Trophées idealCO, des héros territoriaux"
          width="1200" height="318"
          loading="lazy"
          class="-ml-2 h-14 w-auto sm:h-20"
        />
        <h2 id="trophee-titre" class="mt-6 font-heading text-[64px] font-semibold leading-[0.95] tracking-display sm:text-[96px] lg:text-[112px]">
          <span class="sr-only">{{ t.produit }}, </span>Lauréat
          <span class="bg-linear-to-b from-or-clair via-or to-or-fonce bg-clip-text text-transparent">2026</span>
          <span class="sr-only"> des Trophées idealCO</span>
        </h2>
        <p class="mt-7 flex flex-wrap items-center gap-x-3.5 gap-y-3 text-[20px] tracking-[-0.01em] text-white/70 sm:text-[24px]">
          <span><span class="font-medium text-white">{{ t.produit }}</span>, avec</span>
          <span class="inline-flex rounded-xl bg-white px-3 py-2">
            <img :src="`${BASE}img/partners/pays-de-l-ozon.png`" alt="la Communauté de communes du Pays de l'Ozon" width="263" height="99" loading="lazy" class="h-8 w-auto sm:h-9" />
          </span>
        </p>
        <p class="mt-8 max-w-[620px] text-pretty text-corps leading-relaxed text-white/60">
          Le jury a retenu le dossier «&nbsp;{{ t.dossier }}&nbsp;», porté par Nicolas Martinon à la
          Communauté de communes du Pays de l'Ozon, qui instruit ses chantiers de voirie avec
          {{ t.produit }}. Le prix a été remis le 10&nbsp;décembre 2026 à Paris.
        </p>
        <div class="mt-10 flex flex-col gap-3 sm:flex-row">
          <Bouton :href="t.lien" variante="clair">Lire le dossier primé</Bouton>
          <Bouton to="/chantiers" variante="sombre" fleche>Découvrir Chantiers</Bouton>
        </div>
      </BlurReveal>
    </div>
  </section>
</template>
