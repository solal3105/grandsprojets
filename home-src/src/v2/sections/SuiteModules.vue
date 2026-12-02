<template>
  <section id="modules" class="py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[760px]" :delay="0.08">
        <p class="chapeau">La suite Open Projets</p>
        <h2 class="titre-section mt-4">
          Cinq modules.
          <span class="titre-suite">Vous n'activez que ceux qui vous servent.</span>
        </h2>
        <p class="texte-intro mt-6 max-w-[620px]">
          Trois modules s'adressent à vos habitants, deux à vos services. Ils partagent la même
          carte, et un module ajouté plus tard rejoint les autres sans rien refaire.
        </p>
      </BlurReveal>

      <!-- Une grille de six colonnes : les modules qui ont une capture large
           prennent quatre colonnes, ceux qui se montrent sur téléphone deux. -->
      <div class="mt-14 grid grid-cols-1 gap-4 sm:mt-16 lg:grid-cols-6">
        <CardSpotlight
          v-for="c in cartes" :key="c.m.key"
          :as="RouterLink" :to="`/${c.m.key}`"
          :gradient-color="halo(c.m.teinte)"
          class="min-h-[420px] rounded-[22px] border border-line bg-paper transition-colors duration-300 hover:border-black/10"
          :class="c.classe"
          slot-class="flex flex-col"
        >
          <div class="p-7 sm:p-8">
            <span class="flex items-center gap-2.5">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="c.m.tone.bg">
                <component :is="c.m.icon" class="h-4 w-4" :class="c.m.tone.text" />
              </span>
              <span class="font-heading text-[15px] font-medium leading-tight" :class="c.m.tone.text">{{ c.m.name }}</span>
            </span>
            <h3 class="mt-5 max-w-[440px] font-heading text-[20px] font-medium leading-[1.25] tracking-[-0.015em] text-ink">{{ c.m.h1 }}</h3>
            <p class="mt-3 text-[13px] text-ink-muted">{{ c.m.side === SIDE_PUBLIC ? 'Pour vos habitants' : 'Pour vos services' }}</p>
          </div>

          <!-- Capture d'ordinateur : posée en bas à droite, elle déborde de la
               carte comme un document qu'on aurait glissé dessous. -->
          <div v-if="c.vue === 'ordinateur'" class="relative mt-auto h-[240px] overflow-hidden sm:h-[300px]">
            <img
              :src="`${base}${c.m.capture.src}`" :alt="c.m.capture.alt" loading="lazy"
              class="absolute left-7 top-0 w-[900px] max-w-none rounded-tl-xl border-l border-t border-line object-cover object-left-top shadow-flottant transition-transform duration-500 ease-out group-hover:-translate-y-1.5 sm:left-8"
            />
          </div>
          <!-- Capture de téléphone : le haut de l'écran, coupé par le bord. -->
          <div v-else class="relative mt-auto h-[300px] overflow-hidden">
            <div class="absolute left-1/2 top-0 w-[200px] -translate-x-1/2 transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
              <IphoneMockup :src="`${base}${mobiles[c.m.key].src}`" :alt="mobiles[c.m.key].alt" />
            </div>
          </div>
        </CardSpotlight>
      </div>
    </div>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import IphoneMockup from '@/components/inspira/IphoneMockup.vue'
import { moduleByKey, SIDE_PUBLIC } from '../data/modules.js'
import { mobiles } from '../data/vitrine.js'

const base = import.meta.env.BASE_URL

const cartes = [
  { m: moduleByKey.carte, vue: 'ordinateur', classe: 'lg:col-span-4' },
  { m: moduleByKey.travaux, vue: 'telephone', classe: 'lg:col-span-2' },
  { m: moduleByKey.participer, vue: 'telephone', classe: 'lg:col-span-2' },
  { m: moduleByKey.chantiers, vue: 'ordinateur', classe: 'lg:col-span-4' },
  { m: moduleByKey.diagnostic, vue: 'ordinateur', classe: 'lg:col-span-6' },
]

// Le halo qui suit le pointeur prend la couleur du module, très diluée
const halo = (hex) => `color-mix(in srgb, ${hex} 9%, transparent)`
</script>
