<template>
  <section class="relative overflow-hidden pt-28 sm:pt-36">
    <FondTrame class="inset-x-0 top-0 h-[880px]" etendue="70% 60%" />

    <div class="conteneur relative">
      <BlurReveal ouverture class="mx-auto flex max-w-[1040px] flex-col items-center text-center" :delay="0.1">
        <!-- Deux preuves au-dessus du titre : le Trophée idealCO de Chantiers, à
             l'encre, mène à sa bannière juste sous l'ouverture ; l'UGAP mène à
             l'achat public. -->
        <div class="flex flex-wrap items-center justify-center gap-2.5">
          <a
            :href="`#${trophee.ancre}`"
            class="group inline-flex items-center gap-2.5 rounded-full bg-ink py-1.5 pl-2.5 pr-4 text-legende text-white/75 shadow-pill transition-colors hover:bg-ink-hover hover:text-white"
          >
            <img :src="`${base}${trophee.statuette}`" alt="" width="243" height="467" class="h-7 w-auto" />
            <span><span class="font-medium text-white">{{ trophee.titre }}</span><span class="hidden sm:inline">, {{ trophee.produit }}</span></span>
            <Icone :icone="ArrowDown02Icon" class="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href="#achat-public"
            class="group inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-legende text-ink-soft shadow-xs backdrop-blur-sm transition-colors hover:border-black/15 hover:text-ink"
          >
            <span class="font-medium text-ink">Au catalogue de l'UGAP</span>
            <span class="hidden h-3 w-px bg-black/15 sm:block" aria-hidden="true" />
            <span class="hidden sm:inline">Votre collectivité commande sans consultation</span>
            <Icone :icone="ArrowRight02Icon" class="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>

        <h1 class="titre-hero mt-8">
          Projets, chantiers, signalements.
          <span class="titre-suite">Une seule carte pour votre territoire.</span>
        </h1>

        <p class="texte-intro mx-auto mt-7 max-w-[640px]">
          Vos habitants y suivent vos projets et vos chantiers, sans créer de compte. Vos services y
          instruisent la voirie et interrogent les données du territoire.
        </p>

        <div class="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Bouton :to="CONTACT_ANCRE" taille="lg" fleche class="w-full sm:w-auto">Demander une démo</Bouton>
          <Bouton :to="{ hash: '#essayer' }" variante="contour" taille="lg" class="w-full sm:w-auto">Voir la carte de ma commune</Bouton>
        </div>

        <!-- Les cinq modules, nommés dès l'ouverture : chacun mène à sa page. -->
        <ul class="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Les cinq modules">
          <li v-for="m in modules" :key="m.key">
            <router-link :to="`/${m.key}`" class="inline-flex items-center gap-2 text-legende text-ink-muted transition-colors hover:text-ink">
              <span class="h-1.5 w-1.5 rounded-full" :class="m.tone.socle" />
              {{ m.name }}
            </router-link>
          </li>
        </ul>
      </BlurReveal>

      <!-- La démonstration : l'espace de démonstration de la Métropole de Lyon, sur
           ordinateur et sur téléphone. Les deux captures sont réelles. -->
      <ContainerScroll class="relative mx-auto mt-14 max-w-[1080px] pb-20 sm:mt-16 sm:pb-28">
        <div class="relative">
          <div class="relative rounded-[16px] bg-white p-1.5 shadow-cadre">
            <SafariMockup
              url="openprojets.com/ville/metropole-lyon/carte"
              :src="`${base}${carte.capture.src}`"
              :alt="carte.capture.alt"
              loading="eager"
            />
            <BorderBeam :size="260" :duration="14" color-from="#FF0037" color-to="#F2B327" />
          </div>
          <div class="absolute -bottom-10 -right-4 hidden w-[21%] drop-shadow-telephone md:block lg:-right-12">
            <IphoneMockup :src="`${base}${mobiles.carte.src}`" :alt="mobiles.carte.alt" />
          </div>
        </div>
      </ContainerScroll>

    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowDown02Icon, ArrowRight02Icon } from '@hugeicons/core-free-icons'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import ContainerScroll from '@/components/inspira/ContainerScroll.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import IphoneMockup from '@/components/inspira/IphoneMockup.vue'
import BorderBeam from '@/components/inspira/BorderBeam.vue'
import Bouton from '@/components/Bouton.vue'
import FondTrame from '@/components/FondTrame.vue'
import { modules, moduleByKey } from '../data/modules.js'
import { mobiles } from '../data/vitrine.js'
import { CONTACT_ANCRE } from '../data/nav.js'
import { TROPHEE_IDEALCO as trophee } from '../data/distinctions.js'

const base = import.meta.env.BASE_URL
const carte = moduleByKey.carte
</script>

