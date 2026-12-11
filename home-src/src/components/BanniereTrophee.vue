<script setup>
import { ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import Bouton from '@/components/Bouton.vue'
import FondTrame from '@/components/FondTrame.vue'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'
import { useReducedMotion } from '../composables/useReducedMotion.js'

/* La bannière du Trophée idealCO, juste sous l'ouverture de l'accueil, une
 * seule fois sur le site, sur un fond d'encre, le seul où se pose le bloc de
 * marque d'idealCO (lettres blanches) : le trophée en verre qui pivote
 * lentement (vidéo calculée dans Blender, chargée seulement quand la bannière
 * arrive à l'écran, figée sur son affiche pour qui limite les animations),
 * l'année dans l'or de la statuette, la Communauté de communes avec son logo. */

const BASE = import.meta.env.BASE_URL
const video = ref(null)
const visible = ref(false)
const calme = useReducedMotion()

useIntersectionObserver(video, ([entree]) => { visible.value = entree?.isIntersecting ?? false }, { threshold: 0.25 })

watch([visible, calme], ([vu, sansAnimation]) => {
  const el = video.value
  if (!el) return
  if (vu && !sansAnimation) el.play().catch(() => {})
  else el.pause()
})
</script>

<template>
  <section :id="t.ancre" class="relative overflow-hidden bg-ink py-16 text-white sm:py-24" aria-labelledby="trophee-titre">
    <FondTrame sombre class="inset-0" foyer="60% 50%" etendue="75% 95%" />

    <div class="conteneur relative grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-24">
      <video
        ref="video"
        :poster="`${BASE}${t.trophee3d}.jpg`"
        muted
        loop
        playsinline
        preload="none"
        width="720" height="900"
        role="img"
        aria-label="Le trophée en verre des Trophées idealCO remis à Open Projets Chantiers"
        class="mx-auto h-[320px] w-auto rounded-3xl bg-ink sm:h-[380px] lg:h-[440px]"
      >
        <source :src="`${BASE}${t.trophee3d}.webm`" type="video/webm" />
        <source :src="`${BASE}${t.trophee3d}.mp4`" type="video/mp4" />
      </video>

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
