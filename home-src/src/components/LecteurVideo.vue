<template>
  <!-- Une vidéo du site : rien n'est chargé avant le clic. L'affiche est une
       image légère, la vidéo n'est demandée qu'au moment où le visiteur veut la
       voir, et le serveur la sert par morceaux (lecture immédiate). -->
  <div class="relative aspect-video overflow-hidden rounded-[18px] bg-ink shadow-cadre">
    <video
      v-if="lecture"
      class="block h-full w-full"
      :src="src"
      :poster="affiche"
      :title="titre"
      controls
      autoplay
      playsinline
      preload="metadata"
      @ended="lecture = false"
    >
      <track v-if="sousTitres" kind="subtitles" srclang="fr" label="Français" :src="sousTitres" default />
    </video>
    <button
      v-else
      type="button"
      class="group absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      :aria-label="`Lancer la vidéo : ${titre} (${dureeLisible})`"
      @click="lancer"
    >
      <img
        :src="affiche" :alt="description || titre" width="1920" height="1080" loading="lazy" decoding="async"
        class="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] motion-reduce:transition-none"
      />
      <span class="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/5" aria-hidden="true" />
      <span class="absolute inset-0 flex flex-col items-center justify-center gap-3.5 text-white">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink shadow-flottant transition-transform duration-300 group-hover:scale-105 sm:h-[72px] sm:w-[72px]">
          <Icone :icone="PlayIcon" class="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6" />
        </span>
        <span class="rounded-full bg-black/45 px-3.5 py-1.5 text-legende font-medium backdrop-blur-md">
          {{ libelle }}<span class="font-normal text-white/70">, {{ dureeLisible }}<span v-if="mention" class="hidden sm:inline">, {{ mention }}</span></span>
        </span>
      </span>
    </button>
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { computed, ref } from 'vue'
import { PlayIcon } from '@hugeicons/core-free-icons'

const props = defineProps({
  src: { type: String, required: true },
  affiche: { type: String, required: true },
  // Le nom de la vidéo, pour le lecteur et l'étiquette du bouton
  titre: { type: String, required: true },
  description: { type: String, default: '' },
  // Ce qu'on lit sur l'affiche, sous forme d'invitation
  libelle: { type: String, default: 'Regarder la vidéo' },
  // Précision après la durée (« sous-titres inclus »)
  mention: { type: String, default: '' },
  // Durée en secondes, affichée avant tout chargement
  duree: { type: Number, required: true },
  sousTitres: { type: String, default: '' },
  // Nom de l'événement de mesure d'audience émis au lancement
  evenement: { type: String, default: 'video_lancee' },
  proprietes: { type: Object, default: () => ({}) },
})

const lecture = ref(false)

const dureeLisible = computed(() => {
  const m = Math.floor(props.duree / 60), s = Math.round(props.duree % 60)
  return `${m} min ${String(s).padStart(2, '0')}`
})

const lancer = () => {
  lecture.value = true
  window.OPAnalytics?.capture?.(props.evenement, { duree: props.duree, ...props.proprietes })
}
</script>
