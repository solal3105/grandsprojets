<template>
  <section id="presse" class="border-t border-line bg-paper py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[760px]" :delay="0.08">
        <h2 class="titre-section">
          Ils en ont parlé.
        </h2>
      </BlurReveal>

      <!-- Une colonne qui se resserre sous son contenu (minmax(0, 1fr)) : à 320 px, les cartes tiennent dans la page -->
      <div class="mt-14 grid grid-cols-1 gap-4 sm:mt-16 lg:grid-cols-3">
        <!-- Télévision : la citation en grand -->
        <CardSpotlight
          as="a" :href="bfm.url" target="_blank" rel="noopener"
          class="rounded-[22px] border border-line bg-white lg:col-span-2"
          slot-class="flex flex-col justify-between gap-12 p-8 sm:p-10"
        >
          <div class="flex items-center justify-between gap-6">
            <img :src="`${base}${bfm.logo}`" :alt="bfm.logoAlt" class="h-10 w-auto" loading="lazy" />
            <span class="text-legende text-ink-muted">{{ bfm.type }}, {{ bfm.date }}</span>
          </div>
          <blockquote class="font-heading text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[30px]">
            « {{ bfm.citation }} »
          </blockquote>
          <span class="lien-carte">{{ bfm.cta }} <Icone :icone="ArrowUpRight01Icon" class="h-4 w-4" /></span>
        </CardSpotlight>

        <!-- Radio : l'extrait s'écoute sur place -->
        <div class="flex flex-col justify-between gap-10 rounded-[22px] border border-line bg-white p-8 sm:p-10 lg:row-span-2">
          <div class="flex items-center justify-between gap-6">
            <img :src="`${base}${lyonDemain.logo}`" :alt="lyonDemain.logoAlt" class="h-9 w-auto" loading="lazy" />
            <span class="text-legende text-ink-muted">{{ lyonDemain.type }}</span>
          </div>
          <blockquote>
            <p class="text-accroche leading-relaxed text-ink">« {{ lyonDemain.citation }} »</p>
            <cite class="mt-4 block text-petit not-italic text-ink-muted">{{ lyonDemain.signature }}, {{ lyonDemain.date }}</cite>
          </blockquote>

          <div class="rounded-2xl bg-paper p-5">
            <div class="flex items-center gap-3.5">
              <Button
                size="icon-lg"
                class="size-11"
                :aria-label="isPlaying ? 'Mettre en pause' : `Écouter l'extrait`"
                @click="togglePlay"
              >
                <Icone v-if="isPlaying" :icone="PauseIcon" class="size-4" />
                <Icone v-else :icone="PlayIcon" class="ml-0.5 size-4" />
              </Button>
              <span class="min-w-0">
                <span class="block truncate text-petit font-medium text-ink">{{ lyonDemain.audio.emission }}</span>
                <span class="mt-0.5 block text-mention text-ink-muted">{{ lyonDemain.audio.date }}, avec {{ lyonDemain.audio.invites }}</span>
              </span>
            </div>
            <div class="mt-4 flex items-center gap-3">
              <span class="w-10 shrink-0 text-right text-mention tabular-nums text-ink-muted">{{ formatTime(currentTime) }}</span>
              <div ref="progressBar" class="relative h-1 flex-1 cursor-pointer rounded-full bg-black/10" @click="seek" @mousedown="startDrag">
                <div class="absolute inset-y-0 left-0 rounded-full bg-ink" :style="{ width: progress + '%' }" />
              </div>
              <span class="w-10 shrink-0 text-mention tabular-nums text-ink-muted">{{ formatTime(duration) }}</span>
            </div>
          </div>

          <a :href="lyonDemain.url" target="_blank" rel="noopener" class="lien-carte">{{ lyonDemain.cta }} <Icone :icone="ArrowUpRight01Icon" class="h-4 w-4" /></a>
        </div>

        <!-- Webinaire : son titre est sa meilleure citation -->
        <CardSpotlight
          as="a" :href="gazette.url" target="_blank" rel="noopener"
          class="rounded-[22px] border border-line bg-white lg:col-span-2"
          slot-class="grid gap-8 p-8 sm:p-10 md:grid-cols-[180px_1fr] md:gap-10"
        >
          <div class="flex flex-col justify-between gap-6">
            <img :src="`${base}${gazette.logo}`" :alt="gazette.logoAlt" class="h-9 w-auto self-start" loading="lazy" />
            <span class="text-legende text-ink-muted">{{ gazette.type }}, {{ gazette.date }}</span>
          </div>
          <div>
            <h3 class="titre-carte">{{ gazette.titre }}</h3>
            <p class="mt-3 text-corps leading-relaxed text-ink-soft">« {{ gazette.citation }} »</p>
            <span class="lien-carte mt-6">{{ gazette.cta }} <Icone :icone="ArrowUpRight01Icon" class="h-4 w-4" /></span>
          </div>
        </CardSpotlight>
      </div>
    </div>
  </section>
</template>

<script setup>
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { ArrowUpRight01Icon, PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import { bfm, lyonDemain, gazette } from '../data/press.js'
import { useAudioPlayer } from '@/composables/useAudioPlayer.js'

const base = import.meta.env.BASE_URL
const { isPlaying, currentTime, duration, progress, progressBar, togglePlay, seek, startDrag, formatTime } =
  useAudioPlayer(lyonDemain.audio.src)
</script>

<style scoped>
@reference "@/style.css";
.lien-carte { @apply inline-flex items-center gap-1.5 text-petit font-medium text-ink; }
</style>
