<template>
  <!-- La vidéo de présentation : un projet suivi à travers les cinq modules.
       Les moteurs ne regardent pas une vidéo : ils lisent les données
       structurées VideoObject posées dans la page et la transcription, qui est
       le texte dit, mot pour mot. -->
  <section id="film" class="border-t border-line py-24 sm:py-32">
    <div class="conteneur">
      <div class="grid items-end gap-10 lg:grid-cols-[1fr_380px]">
        <BlurReveal class="max-w-[760px]" :delay="0.08">
          <p class="chapeau">Le film</p>
          <h2 class="titre-section mt-4">
            Un projet suivi de l'annonce au bilan.
            <span class="titre-suite">Les cinq modules en moins de cinq minutes.</span>
          </h2>
        </BlurReveal>
        <p class="texte lg:pb-2">
          La délibération, la permission de voirie, la rue barrée, le panneau tombé, puis le choix
          du projet suivant : chaque étape montre le module qui s'en occupe.
        </p>
      </div>

      <figure class="mx-auto mt-14 max-w-[1040px] sm:mt-16">
        <LecteurVideo
          :src="videoPresentation.fichier"
          :affiche="videoPresentation.affiche"
          :titre="videoPresentation.nom"
          :description="videoPresentation.description"
          :duree="videoPresentation.duree"
          libelle="Regarder la présentation"
          mention="sous-titres inclus"
          evenement="video_presentation_lancee"
        />
        <figcaption class="mt-5 flex justify-end">
          <button
            type="button"
            class="inline-flex items-center gap-2 text-[14px] font-medium text-ink underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-ink"
            :aria-expanded="transcriptionOuverte"
            aria-controls="film-transcription"
            @click="transcriptionOuverte = !transcriptionOuverte"
          >
            <FileText class="h-4 w-4" />
            {{ transcriptionOuverte ? 'Masquer la transcription' : 'Lire la transcription' }}
          </button>
        </figcaption>

        <!-- La transcription reste dans la page, repliée : les moteurs la
             lisent dans les deux cas, le visiteur ne la voit que s'il la
             demande. -->
        <div v-show="transcriptionOuverte" id="film-transcription" class="mt-6 space-y-4 rounded-[18px] border border-line bg-paper p-6 sm:p-8">
          <p v-for="(p, i) in videoPresentation.transcription" :key="i" class="text-[15px] leading-relaxed text-ink-soft">{{ p }}</p>
        </div>
      </figure>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { FileText } from 'lucide-vue-next'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import LecteurVideo from '@/components/ui/LecteurVideo.vue'
import { videoPresentation, videoUrl, afficheUrl } from '../data/videoPresentation.js'

const transcriptionOuverte = ref(false)

/* Durée au format ISO 8601, celui que les données structurées attendent. */
const dureeIso = () => {
  const m = Math.floor(videoPresentation.duree / 60), s = Math.round(videoPresentation.duree % 60)
  return `PT${m}M${s}S`
}

/* Les données structurées sont posées à l'arrivée et retirées au départ :
   une seule page porte cette vidéo. */
let balise = null
onMounted(() => {
  balise = document.createElement('script')
  balise.type = 'application/ld+json'
  balise.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: videoPresentation.nom,
    description: videoPresentation.description,
    thumbnailUrl: [afficheUrl()],
    uploadDate: videoPresentation.publieLe,
    duration: dureeIso(),
    contentUrl: videoUrl(),
    inLanguage: 'fr-FR',
    transcript: videoPresentation.transcription.join('\n\n'),
    publisher: { '@type': 'Organization', name: 'Open Projets', url: 'https://openprojets.com/' },
  })
  document.head.appendChild(balise)
})
onUnmounted(() => { balise?.remove(); balise = null })
</script>
