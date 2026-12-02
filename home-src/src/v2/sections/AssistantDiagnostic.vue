<template>
  <!-- Le Diagnostic terrain, sur fond d'encre : c'est l'outil des services,
       et le seul où l'on parle à une IA. Tout ce qui s'affiche ici vient de
       l'espace d'essai de Grenoble-Alpes-Métropole. -->
  <section id="diagnostic" class="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
    <div class="grille-fond pointer-events-none absolute inset-x-0 top-0 h-[620px]">
      <FlickeringGrid color="#A594FF" :max-opacity="0.22" :flicker-chance="0.12" :square-size="3" :grid-gap="7" />
    </div>

    <div class="conteneur relative">
      <div class="grid items-end gap-10 lg:grid-cols-[1fr_380px]">
        <BlurReveal class="max-w-[760px]" :delay="0.08">
          <p class="flex items-center gap-2 text-[13px] font-medium text-mod-diagnostic-light">
            <component :is="diag.icon" class="h-4 w-4" />
            {{ diag.name }}
          </p>
          <h2 class="titre-section mt-4 !text-white">
            Posez une question sur un secteur.
            <span class="text-white/45">La réponse cite ses sources.</span>
          </h2>
        </BlurReveal>
        <p class="text-[15px] leading-relaxed text-white/60 lg:pb-2">
          L'assistant cherche dans les données de votre territoire, trace la zone sur une carte et
          répond en renvoyant à chaque observation. Les chiffres sont calculés sur vos données,
          jamais inventés par l'IA.
        </p>
      </div>

      <!-- La question, tapée comme dans l'outil, puis sa vraie réponse. -->
      <div class="mt-14 sm:mt-16">
        <div class="mx-auto mb-6 flex max-w-[1040px] justify-end">
          <TextGenerateEffect
            :words="assistant.question"
            class="max-w-[520px] rounded-2xl rounded-br-md bg-white/[0.08] px-5 py-3.5 text-[15px] leading-relaxed text-white/90 ring-1 ring-white/10"
          />
        </div>
        <div class="relative mx-auto max-w-[1040px] rounded-[16px] bg-white/[0.04] p-1.5 ring-1 ring-white/10">
          <SafariMockup
            sombre
            url="Diagnostic terrain, Grenoble-Alpes-Métropole"
            :src="`${base}${assistant.captures.reponse.src}`"
            :alt="assistant.captures.reponse.alt"
          />
          <BorderBeam :size="300" :duration="12" color-from="#A594FF" color-to="#7546CC" />
        </div>
      </div>

      <!-- Les nombres de cette réponse, tels qu'ils s'affichent dans l'outil -->
      <dl class="mx-auto mt-16 grid max-w-[1040px] gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3">
        <div v-for="c in assistant.chiffres" :key="c.libelle" class="bg-ink px-6 py-7">
          <dt class="sr-only">{{ c.libelle }}</dt>
          <dd>
            <span class="font-heading text-[40px] font-medium leading-none tracking-[-0.03em] text-white">
              <NumberTicker :value="c.valeur" :decimal-places="c.decimales" />{{ c.unite ? ` ${c.unite}` : '' }}
            </span>
            <span class="mt-3 block text-[14px] leading-relaxed text-white/55">{{ c.libelle }}</span>
          </dd>
        </div>
      </dl>

      <div class="mx-auto mt-4 grid max-w-[1040px] gap-4 md:grid-cols-2">
        <figure v-for="f in vignettes" :key="f.capture.src" class="overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
          <div class="relative h-[220px] overflow-hidden sm:h-[260px]">
            <img
              :src="`${base}${f.capture.src}`" :alt="f.capture.alt" loading="lazy"
              class="absolute inset-0 h-full w-full object-cover" :class="f.cadrage"
            />
          </div>
          <figcaption class="px-6 py-5">
            <span class="block font-heading text-[16px] font-medium text-white">{{ f.titre }}</span>
            <span class="mt-1.5 block text-[14px] leading-relaxed text-white/55">{{ f.texte }}</span>
          </figcaption>
        </figure>
      </div>

      <div class="mx-auto mt-12 flex max-w-[1040px] flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="max-w-[560px] text-[14px] leading-relaxed text-white/50">
          L'assistant décrit ce que disent les données. Il ne note rien, ne classe rien et ne
          recommande aucun aménagement : la décision reste à vos services.
        </p>
        <Bouton to="/diagnostic" variante="clair" fleche>Découvrir le Diagnostic</Bouton>
      </div>
    </div>
  </section>
</template>

<script setup>
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import BorderBeam from '@/components/inspira/BorderBeam.vue'
import FlickeringGrid from '@/components/inspira/FlickeringGrid.vue'
import NumberTicker from '@/components/inspira/NumberTicker.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import TextGenerateEffect from '@/components/inspira/TextGenerateEffect.vue'
import Bouton from '@/components/ui/Bouton.vue'
import { moduleByKey } from '../data/modules.js'
import { assistant } from '../data/vitrine.js'

const base = import.meta.env.BASE_URL
const diag = moduleByKey.diagnostic

const vignettes = [
  {
    capture: assistant.captures.sources, cadrage: 'object-right-top',
    titre: 'Chaque source se retrouve sur la carte',
    texte: 'Les sept remarques citées sont numérotées, placées sur la rue et lisibles en entier.',
  },
  {
    capture: assistant.captures.graphique, cadrage: 'object-[30%_40%]',
    titre: 'Une tendance se lit en graphique',
    texte: "Les accidents impliquant un vélo à Grenoble, année par année, d'après le fichier national.",
  },
]
</script>

<style scoped>
.grille-fond {
  -webkit-mask-image: radial-gradient(ellipse 60% 70% at 70% 0%, #000 0%, transparent 75%);
  mask-image: radial-gradient(ellipse 60% 70% at 70% 0%, #000 0%, transparent 75%);
}
</style>
