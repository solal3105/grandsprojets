<template>
  <div v-if="alt">
    <!-- Ouverture : ce que fait l'outil déjà en place, ce qu'Open Projets y
         ajoute, puis la carte elle-même. -->
    <section class="relative overflow-hidden pt-28 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[760px]" />
      <div class="conteneur relative">
        <BlurReveal ouverture class="mx-auto flex max-w-[900px] flex-col items-center text-center" :delay="0.08">
          <p class="chapeau">{{ alt.hero.eyebrow }}</p>
          <h1 class="titre-page mt-6">
            {{ alt.hero.titleLine1 }}
            <span class="titre-suite">{{ alt.hero.titleLine2 }}.</span>
          </h1>
          <p class="texte-intro mx-auto mt-7 max-w-[660px]">{{ alt.hero.intro }}</p>
          <div class="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Bouton :to="{ hash: '#contact' }" taille="lg" fleche class="w-full sm:w-auto">Demander une démo</Bouton>
            <Bouton :href="carte.live.url" variante="contour" taille="lg" class="w-full sm:w-auto">{{ carte.live.label }}</Bouton>
          </div>
        </BlurReveal>

        <ContainerScroll class="relative mx-auto mt-16 sm:mt-20" :angle="12">
          <div class="relative">
            <div class="relative rounded-[16px] bg-white p-1.5 shadow-cadre">
              <SafariMockup :url="urlCarte" :src="`${base}${carte.capture.src}`" :alt="carte.capture.alt" :width="carte.capture.largeur" :height="carte.capture.hauteur" loading="eager" />
            </div>
            <div class="absolute -bottom-10 -right-4 hidden w-[19%] drop-shadow-telephone md:block lg:-right-10">
              <IphoneMockup :src="`${base}${mobiles.fiche.src}`" :alt="mobiles.fiche.alt" />
            </div>
          </div>
        </ContainerScroll>
      </div>
    </section>

    <!-- Ce qu'est Open Projets, en quatre points : identique pour toutes les
         pages de comparaison. -->
    <section class="py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">Concrètement</p>
          <h2 class="titre-section mt-4">
            Open Projets, c'est la carte de vos projets.
            <span class="titre-suite">Publiée par vos équipes, lue par vos habitants sans compte.</span>
          </h2>
        </div>
        <ul class="mt-14 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="p in piliers" :key="p.titre" class="flex flex-col bg-white p-7">
            <component :is="p.icon" class="h-5 w-5 text-ink" />
            <h3 class="mt-6 font-heading text-[16px] font-medium leading-snug tracking-[-0.01em] text-ink">{{ p.titre }}</h3>
            <p class="mt-2 text-[14px] leading-relaxed text-ink-muted">{{ p.texte }}</p>
          </li>
        </ul>
      </div>
    </section>

    <!-- L'outil déjà en place, reconnu pour ce qu'il fait bien, puis là où
         Open Projets prend le relais. -->
    <section class="border-t border-line bg-paper py-24 sm:py-32">
      <div class="conteneur">
        <div class="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p class="chapeau">Soyons justes</p>
            <h2 class="titre-bloc mt-4">{{ alt.context.title }}</h2>
            <p class="texte-intro mt-6">{{ alt.context.intro }}</p>
          </div>
          <ul class="divide-y divide-line border-y border-line lg:mt-2">
            <li v-for="s in alt.context.strengths" :key="s" class="flex gap-3.5 py-4">
              <Check class="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
              <span class="text-[15px] leading-relaxed text-ink-soft">{{ s }}</span>
            </li>
          </ul>
        </div>

        <div class="mt-14 rounded-[22px] bg-ink p-8 text-white sm:p-12">
          <p class="text-[13px] font-medium text-white/50">{{ alt.bridge.title }}</p>
          <p class="mt-5 max-w-[700px] text-[18px] leading-relaxed text-white/85 sm:text-[20px]">{{ alt.bridge.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Le produit, en captures réelles : les mêmes que sur les pages des
         modules, lues dans data/modules.js. -->
    <section class="py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">Dans le produit</p>
          <h2 class="titre-section mt-4">
            Ce que vos habitants voient.
            <span class="titre-suite">Et ce que vos équipes font pour le publier.</span>
          </h2>
        </div>
        <div class="mt-14 grid gap-4 md:grid-cols-2">
          <article v-for="f in apercus" :key="f.capture.src" class="flex flex-col overflow-hidden rounded-[22px] border border-line bg-paper">
            <div class="p-1.5 pb-0">
              <SafariMockup :src="`${base}${f.capture.src}`" :alt="f.capture.alt" :width="f.capture.largeur" :height="f.capture.hauteur" />
            </div>
            <div class="flex flex-1 flex-col p-7">
              <router-link :to="`/${f.module.key}`" class="inline-flex w-fit items-center gap-2 text-[13px] font-medium transition-opacity hover:opacity-75" :class="f.module.tone.text">
                <span class="h-1.5 w-1.5 rounded-full" :class="f.module.tone.socle" />
                {{ f.module.name }}
              </router-link>
              <h3 class="mt-3 font-heading text-[20px] font-medium leading-snug tracking-[-0.015em] text-ink">{{ f.titre }}</h3>
              <p class="texte mt-3">{{ f.texte }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Le tableau : ce que chacun propose, sourcé -->
    <section class="border-t border-line bg-paper py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">En un coup d'œil</p>
          <h2 class="titre-section mt-4">{{ alt.comparison.title }}.</h2>
          <p class="texte-intro mt-6">{{ alt.comparison.intro }}</p>
        </div>

        <div class="mt-12 overflow-x-auto rounded-[22px] border border-line bg-white">
          <table class="w-full min-w-[560px] text-[14px]">
            <thead>
              <tr class="border-b border-line">
                <th scope="col" class="w-2/5 px-5 py-4 text-left font-medium text-ink-muted"><span class="sr-only">Critère</span></th>
                <th scope="col" class="bg-paper px-5 py-4 text-left font-heading text-[15px] font-semibold text-ink">Open Projets</th>
                <th scope="col" class="px-5 py-4 text-left font-medium text-ink-muted">{{ alt.comparison.competitorLabel }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr v-for="row in alt.comparison.rows" :key="row.label">
                <th scope="row" class="px-5 py-4 text-left font-normal text-ink-soft">{{ row.label }}</th>
                <td class="bg-paper px-5 py-4">
                  <span class="inline-flex items-center gap-2 font-medium text-ink">
                    <Check class="h-4 w-4 shrink-0" />
                    {{ row.op }}
                  </span>
                </td>
                <td class="px-5 py-4">
                  <span v-if="row.comp === false" class="inline-flex items-center gap-1.5 text-ink-muted">
                    <Minus class="h-4 w-4 shrink-0" />
                    Non proposé
                  </span>
                  <span v-else class="text-ink-soft">{{ row.comp }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="alt.sources?.length" class="mt-5 text-[13px] leading-relaxed text-ink-muted">
          Sources consultées :
          <template v-for="(s, i) in alt.sources" :key="s.url">
            <a :href="s.url" target="_blank" rel="noopener" class="underline decoration-black/20 underline-offset-4 hover:text-ink hover:decoration-ink">{{ s.label }}</a><span v-if="i < alt.sources.length - 1">, </span>
          </template>.
        </p>

        <div class="mt-12 flex max-w-[720px] gap-5 rounded-[22px] border border-line bg-white p-7 sm:p-8">
          <Puzzle class="mt-0.5 h-5 w-5 shrink-0 text-ink" />
          <div>
            <h3 class="font-heading text-[17px] font-medium text-ink">{{ alt.coexist.title }}</h3>
            <p class="texte mt-2">{{ alt.coexist.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <DemoChoice />
    <ContactBlock :referrer="alt.referrer" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Check, FileText, HardHat, Map, Minus, Puzzle, QrCode } from 'lucide-vue-next'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import ContainerScroll from '@/components/inspira/ContainerScroll.vue'
import IphoneMockup from '@/components/inspira/IphoneMockup.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import Bouton from '@/components/ui/Bouton.vue'
import FondTrame from '@/components/ui/FondTrame.vue'
import { alternatives } from '@/data/alternatives.js'
import { moduleByKey } from '@/v2/data/modules.js'
import { mobiles } from '@/v2/data/vitrine.js'
import DemoChoice from '@/v2/components/DemoChoice.vue'
import ContactBlock from '@/v2/components/ContactBlock.vue'

const base = import.meta.env.BASE_URL
const route = useRoute()
const alt = computed(() => alternatives[route.meta.altKey])

const carte = moduleByKey.carte
const urlCarte = carte.live.url.replace(/^https?:\/\//, '').replace(/\/$/, '')

// Le produit Open Projets : identique quel que soit l'outil comparé.
const piliers = [
  { icon: Map, titre: 'Une carte publique', texte: 'Tous vos projets placés sur une carte à vos couleurs, avec recherche, filtres et catégories, sans inscription.' },
  { icon: FileText, titre: 'Une fiche par projet', texte: 'Photos, description, statut et calendrier, sur une page qui a sa propre adresse et se partage.' },
  { icon: HardHat, titre: 'Les travaux du quotidien', texte: "L'emprise, les dates et l'avancement de chaque chantier : vos riverains savent quoi, où et quand." },
  { icon: QrCode, titre: 'Sans application', texte: "Un lien, un QR code ou un cadre sur votre site suffisent. Vos habitants n'installent rien." },
]

/* Quatre fonctions des modules Carte et Travaux, telles que les pages des
 * modules les présentent : la capture et le texte viennent de data/modules.js. */
const fonction = (cle, image) => {
  const module = moduleByKey[cle]
  const f = module.features.find((x) => x.capture.src.endsWith(`/${cle}/${image}.webp`))
  return { ...f, module }
}
const apercus = [
  fonction('carte', 'fiche'),
  fonction('travaux', 'fiche'),
  fonction('carte', 'creation'),
  fonction('carte', 'marque'),
]
</script>
