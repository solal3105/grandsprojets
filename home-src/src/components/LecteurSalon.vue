<template>
  <!-- Le lecteur de l'écran de salon (/video) : la vidéo d'accueil en boucle et
       les films des modules. Un clic sur l'image met en pause ou relance, comme
       dans tout lecteur ; les commandes restent sous l'image, pour ne pas cacher
       la fin des sous-titres. Le son d'abord : sur un stand, c'est le geste
       qu'on cherche. `remplir` lui fait prendre toute la hauteur de son parent
       (un film), sinon l'image garde le format 16/9 (l'accueil). `sansBarre`
       (l'accueil, une boucle que personne ne parcourt) ne garde que le son, posé
       en haut de l'image, loin des sous-titres. -->
  <div class="flex flex-col" :class="{ 'h-full': remplir }">
    <div class="ecran relative overflow-hidden bg-black" :class="remplir ? 'ecran--remplir' : 'ecran--cadre'">
      <video
        ref="video"
        class="w-full h-full object-contain cursor-pointer"
        :src="src"
        :poster="affiche"
        :loop="boucle"
        autoplay
        :muted="!avecSon"
        playsinline
        preload="auto"
        disablepictureinpicture
        :aria-label="libelle"
        @click="basculerLecture"
        @play="lecture = true"
        @pause="lecture = false"
        @timeupdate="lecture && $emit('avance')"
        @loadedmetadata="lireDuree"
        @ended="$emit('fin')"
      >
        <track v-if="sousTitres" kind="subtitles" srclang="fr" label="Français" :src="sousTitres" default>
      </video>
      <button
        v-if="!lecture"
        type="button"
        class="reprise absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-20 h-20 rounded-full bg-black/60 ring-1 ring-white/25 hover:bg-black/75"
        :aria-label="`Reprendre ${nom}`"
        @click="basculerLecture"
      >
        <Icone :icone="PlayIcon" class="w-9 h-9 translate-x-0.5" />
      </button>
      <button
        v-if="sansBarre"
        type="button"
        class="son absolute inline-flex items-center gap-2 rounded-full bg-black/60 ring-1 ring-white/25 hover:bg-black/75 p-2.5 sm:px-4 font-medium whitespace-nowrap"
        :aria-pressed="!muet"
        @click="basculerSon"
      >
        <Icone :icone="muet ? VolumeOffIcon : VolumeHighIcon" class="w-4 h-4" />
        <!-- Sur un téléphone, l'icône seule : le film y est petit -->
        <span class="sr-only sm:not-sr-only">{{ muet ? 'Activer le son' : 'Couper le son' }}</span>
      </button>
    </div>

    <div v-if="!sansBarre" class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 sm:flex-nowrap sm:gap-3">
      <button
        type="button"
        :class="[BOUTON, 'size-11']"
        :aria-label="lecture ? `Mettre ${nom} en pause` : `Reprendre ${nom}`"
        @click="basculerLecture"
      >
        <Icone v-if="lecture" :icone="PauseIcon" class="w-4 h-4" />
        <Icone v-else :icone="PlayIcon" class="w-4 h-4" />
      </button>
      <input
        class="curseur order-first basis-full min-w-0 sm:order-0 sm:basis-0 sm:flex-1"
        type="range"
        min="0"
        :max="duree"
        step="0.1"
        :value="temps"
        :style="{ '--avance': duree ? temps / duree : 0 }"
        :aria-label="`Position dans ${nom}`"
        :aria-valuetext="`${horloge(temps)} sur ${horloge(duree)}`"
        @input="chercher"
      >
      <span class="mr-auto text-sm tabular-nums text-white/75 whitespace-nowrap">
        {{ horloge(temps) }} / {{ horloge(duree) }}
      </span>
      <button type="button" :class="[BOUTON, 'px-4 py-2.5']" :aria-pressed="!muet" @click="basculerSon">
        <Icone v-if="muet" :icone="VolumeOffIcon" class="w-4 h-4" />
        <Icone v-else :icone="VolumeHighIcon" class="w-4 h-4" />
        {{ muet ? 'Activer le son' : 'Couper le son' }}
      </button>
      <button v-if="sousTitres" type="button" :class="[BOUTON, 'px-4 py-2.5']" :aria-pressed="sousTitresVisibles" @click="basculerSousTitres">
        <Icone :icone="ClosedCaptionIcon" class="w-4 h-4" />
        <span class="sr-only sm:not-sr-only">{{ sousTitresVisibles ? 'Masquer les sous-titres' : 'Afficher les sous-titres' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ClosedCaptionIcon, PauseIcon, PlayIcon, VolumeHighIcon, VolumeOffIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'

const props = defineProps({
  src: { type: String, required: true },
  affiche: { type: String, required: true },
  // Ce que dit la vidéo à un lecteur d'écran
  libelle: { type: String, required: true },
  // « la vidéo » ou « le film », pour les libellés des commandes
  nom: { type: String, required: true },
  // Durée en secondes, affichée avant le chargement
  duree: { type: Number, required: true },
  sousTitres: { type: String, default: '' },
  boucle: { type: Boolean, default: false },
  // Lancé d'un geste du visiteur, le film peut partir avec le son
  avecSon: { type: Boolean, default: false },
  remplir: { type: Boolean, default: false },
  // Pas de barre de lecture : le son seul, sur l'image
  sansBarre: { type: Boolean, default: false },
})
// `avance` à chaque cran de lecture (la veille du salon le compte comme un
// geste : un film qu'on regarde ne se referme pas), `fin` au bout du film
defineEmits(['avance', 'fin'])

const BOUTON = 'inline-flex items-center justify-center gap-2 shrink-0 rounded-full bg-white/10 hover:bg-white/20 text-sm font-medium whitespace-nowrap transition-colors duration-300'

const video = ref(null)
// Elle part d'elle-même : la reprise ne s'affiche qu'une fois la lecture refusée ou arrêtée
const lecture = ref(true)
const muet = ref(!props.avecSon)
const sousTitresVisibles = ref(true)
const temps = ref(0)
const duree = ref(props.duree)
// Une pause demandée par le visiteur n'est pas défaite par la page.
let pauseVoulue = false

function jouer() {
  const v = video.value
  if (!v) return
  v.muted = muet.value
  v.play().catch(() => {
    if (v.muted) { lecture.value = !v.paused; return }
    // Le navigateur refuse le son : la vidéo part muette, le son s'active d'un geste
    v.muted = true
    muet.value = true
    v.play().catch(() => { lecture.value = !v.paused })
  })
}
function basculerLecture() {
  const v = video.value
  if (!v) return
  pauseVoulue = !v.paused
  if (v.paused) jouer()
  else v.pause()
}
function basculerSon() {
  const v = video.value
  if (!v) return
  v.muted = !v.muted
  muet.value = v.muted
  if (v.paused && !pauseVoulue) v.play().catch(() => {})
}
function basculerSousTitres() {
  sousTitresVisibles.value = !sousTitresVisibles.value
  const piste = video.value?.textTracks?.[0]
  if (piste) piste.mode = sousTitresVisibles.value ? 'showing' : 'hidden'
}
function lireDuree() {
  if (Number.isFinite(video.value?.duration)) duree.value = video.value.duration
}
function chercher(e) {
  const v = video.value
  if (!v) return
  v.currentTime = Number(e.target.value)
  temps.value = v.currentTime
}
function horloge(s) {
  const t = Math.max(0, Math.floor(s || 0))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/* Le curseur avance à chaque image, pour qu'il glisse */
let image = 0
function animer() {
  image = requestAnimationFrame(animer)
  const v = video.value
  if (v && !v.paused) temps.value = v.currentTime
}

onMounted(() => {
  jouer()
  image = requestAnimationFrame(animer)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(image)
  video.value?.pause()
})

/* Ce que la page peut demander au lecteur : le mettre de côté le temps d'un
 * écran (`pause`, sans que ce soit la pause du visiteur), le relancer (sauf si
 * le visiteur l'a arrêté, à moins de `forcer`), savoir s'il tourne, et la vidéo
 * elle-même (le plein écran de l'iPhone ne sait viser qu'elle). */
defineExpose({
  video,
  enLecture: () => !!video.value && !video.value.paused,
  pause: () => video.value?.pause(),
  relancer({ forcer = false } = {}) {
    if (forcer) pauseVoulue = false
    if (!pauseVoulue && video.value?.paused) jouer()
  },
})
</script>

<style scoped>
.ecran--cadre {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 20px;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 8%);
}
/* Arrondi comme les panneaux des modules qui l'entourent */
@media (min-width: 1536px) {
  .ecran--cadre {
    border-radius: 24px;
  }
}
.ecran--remplir {
  flex: 1;
  min-height: 0;
  border-radius: 12px;
}
.ecran video::cue {
  font-family: var(--font-sans);
  font-size: clamp(16px, 2.4vh, 30px);
  line-height: 1.35;
  background: rgb(0 0 0 / 70%);
}
.reprise,
.son {
  transition: background-color 0.3s ease-in-out;
}
.son {
  top: 16px;
  right: 16px;
  font-size: 14px;
}
@media (min-width: 1536px) {
  .son {
    top: 20px;
    right: 20px;
    font-size: 16px;
  }
}

/* Le curseur de lecture : la part déjà lue en blanc plein, le reste en blanc
   voilé. --avance va de 0 à 1. */
.curseur {
  -webkit-appearance: none;
  appearance: none;
  height: 24px;
  background: transparent;
  cursor: pointer;
}
.curseur::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, #fff calc(var(--avance) * 100%), rgb(255 255 255 / 25%) 0);
}
.curseur::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, #fff calc(var(--avance) * 100%), rgb(255 255 255 / 25%) 0);
}
.curseur::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 50%;
  background: #fff;
}
.curseur::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 0;
  border-radius: 50%;
  background: #fff;
}
</style>
