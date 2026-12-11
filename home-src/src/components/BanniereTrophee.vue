<script setup>
import Bouton from '@/components/Bouton.vue'
import FondTrame from '@/components/FondTrame.vue'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'

/* La bannière du Trophée idealCO, sur un fond d'encre, le seul où se pose le
 * bloc de marque d'idealCO (lettres blanches) : la statuette en grand, l'année
 * dans l'or de la statuette, la Communauté de communes avec son logo. L'accueil
 * la montre juste sous son ouverture et mène à Chantiers ; la page Chantiers la
 * porte sous la sienne, à l'ancre où mène le bandeau de tête. */
defineProps({
  // Le second bouton : la page Chantiers sur l'accueil, la démo sur la page Chantiers.
  suite: { type: Object, required: true },
})

const BASE = import.meta.env.BASE_URL
</script>

<template>
  <section :id="t.ancre" class="relative overflow-hidden bg-ink py-20 text-white sm:py-28" aria-labelledby="trophee-titre">
    <FondTrame sombre class="inset-0" foyer="60% 50%" etendue="75% 95%" />

    <div class="conteneur relative grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-24">
      <img
        :src="`${BASE}${t.statuette}`"
        alt="La statuette des Trophées idealCO"
        width="243" height="467"
        loading="lazy"
        class="mx-auto h-[260px] w-auto drop-shadow-sombre sm:h-[360px] lg:ml-8 lg:h-[460px]"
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
          <Bouton :to="suite.to" variante="sombre" fleche>{{ suite.libelle }}</Bouton>
        </div>
      </BlurReveal>
    </div>
  </section>
</template>
