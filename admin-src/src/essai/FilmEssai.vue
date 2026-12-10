<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { PlayIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { filmsModules } from '../../../home-src/src/data/filmsModules.js'
import * as mesure from './mesure.js'

/* Le film du Diagnostic terrain, celui de la page du module (home-src) : un
 * aperçu muet de 23 secondes tourne en boucle (cinq réponses du film, de jour
 * comme de nuit), et un geste lance le film entier, avec le son. L'aperçu ne
 * démarre pas seul quand le visiteur a demandé moins de mouvement ; il reste
 * alors son affiche. Les fichiers sont servis par le site sous /video/modules/
 * (video/README.md). */
const FILM = filmsModules.diagnostic
const APERCU = '/video/modules/diagnostic-apercu.mp4'
const AFFICHE = '/video/modules/diagnostic-apercu.webp'

const film = ref(false)
const apercu = ref(null)
const entier = ref(null)

const minutes = `${Math.floor(FILM.duree / 60)} min ${String(Math.round(FILM.duree % 60)).padStart(2, '0')}`

// L'aperçu ne tourne que tant qu'on le voit : un téléphone ne décode pas une vidéo qu'on a fait défiler
const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
useIntersectionObserver(apercu, ([entree]) => {
  const v = apercu.value
  if (!v || calme || film.value) return
  // Safari en mode économie d'énergie refuse la lecture : l'affiche reste, le bouton aussi
  if (entree?.isIntersecting) v.play()?.catch(() => {})
  else v.pause()
})

// En quittant la page, les deux vidéos lâchent leur téléchargement
onBeforeUnmount(() => {
  for (const v of [apercu.value, entier.value]) {
    if (!v) continue
    v.pause()
    v.removeAttribute('src')
    v.load()
  }
})

/* Le film se lance dans le geste lui-même : Safari ne laisse jouer le son
 * qu'à une lecture demandée pendant le clic, pas à une vidéo créée après lui. */
function lancer() {
  film.value = true
  apercu.value?.pause()
  // Le film n'est demandé qu'ici : WebKit le chargerait sinon dès l'affichage, malgré preload="none"
  if (entier.value) {
    entier.value.src = FILM.fichier
    entier.value.play()?.catch(() => {})
  }
  mesure.filmLance()
}
</script>

<template>
  <div class="relative aspect-video overflow-hidden rounded-[28px] bg-muted ring-1 ring-foreground/8 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]" data-film>
    <video
      v-show="film" ref="entier" class="block size-full bg-black" :poster="FILM.affiche"
      title="Diagnostic terrain, le film du module" controls playsinline preload="none" data-film-entier
    />
    <button
      v-if="!film" type="button" class="group absolute inset-0 block size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
      :aria-label="`Regarder le film de Diagnostic terrain, ${minutes}, avec le son`" @click="lancer"
    >
      <video
        ref="apercu" class="block size-full object-cover" :src="APERCU" :poster="AFFICHE"
        muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1" data-film-apercu
      />
      <span class="absolute inset-0 bg-gradient-to-b from-black/35 via-black/0 to-black/0 transition-opacity duration-300 group-hover:opacity-70" aria-hidden="true" />
      <span class="absolute top-3 right-3 flex items-center gap-3 rounded-full bg-black/55 py-1 pr-3.5 pl-1 sm:py-1.5 sm:pr-4 sm:pl-1.5 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-[1.03] sm:top-5 sm:right-5">
        <span class="flex size-8 items-center justify-center rounded-full bg-white text-black sm:size-10"><Icone :icone="PlayIcon" class="ml-0.5 size-4 fill-current" /></span>
        <span class="text-sm font-medium"><span class="max-sm:hidden">Regarder le film, </span><span class="font-normal sm:text-white/75">{{ minutes }}<span class="max-sm:hidden">, avec le son</span></span></span>
      </span>
    </button>
  </div>
</template>
