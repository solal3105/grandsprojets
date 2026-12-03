<template>
  <section id="modules" class="py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[760px]" :delay="0.08">
        <h2 class="titre-section">
          Cinq modules.
          <span class="titre-suite">Vous n'activez que ceux qui vous servent.</span>
        </h2>
        <p class="texte-intro mt-6 max-w-[620px]">
          Trois servent vos habitants, deux vos services.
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
          <!-- Le nom du module est le titre de la carte : c'est lui qu'on lit
               avant de cliquer ; la phrase dessous dit ce qu'il fait. -->
          <div class="p-7 sm:p-8">
            <span class="flex items-center gap-2 text-[13px] text-ink-muted">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" :class="c.m.tone.bg">
                <component :is="c.m.icon" class="h-3.5 w-3.5" :class="c.m.tone.text" />
              </span>
              {{ c.m.side === SIDE_PUBLIC ? 'Pour vos habitants' : 'Pour vos services' }}
            </span>
            <h3 class="mt-5 text-balance font-heading text-[26px] font-medium leading-[1.12] tracking-[-0.025em] sm:text-[30px]" :class="c.m.tone.text">{{ c.m.name }}</h3>
            <p class="mt-3 max-w-[440px] text-pretty text-[16px] leading-relaxed text-ink-soft">{{ c.m.h1 }}</p>
          </div>

          <!-- Capture d'ordinateur : posée en bas à droite, elle déborde de la
               carte comme un document qu'on aurait glissé dessous. -->
          <div v-if="c.vue === 'ordinateur'" class="relative mt-auto h-[240px] overflow-hidden sm:h-[300px]">
            <img
              :src="`${base}${c.m.capture.src}`" :alt="c.m.capture.alt" loading="lazy" :class="c.largeur"
              class="absolute left-7 top-0 max-w-none rounded-tl-xl border-l border-t border-line object-cover object-left-top shadow-flottant transition-transform duration-500 ease-out group-hover:-translate-y-1.5 sm:left-8"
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
  // La carte est montrée un peu plus petite, pour que ses projets, répartis
  // sur toute la Métropole, tiennent dans la tuile à côté du panneau.
  { m: moduleByKey.carte, vue: 'ordinateur', classe: 'lg:col-span-4', largeur: 'w-[760px]' },
  { m: moduleByKey.travaux, vue: 'telephone', classe: 'lg:col-span-2' },
  { m: moduleByKey.participer, vue: 'telephone', classe: 'lg:col-span-2' },
  { m: moduleByKey.chantiers, vue: 'ordinateur', classe: 'lg:col-span-4', largeur: 'w-[900px]' },
  { m: moduleByKey.diagnostic, vue: 'ordinateur', classe: 'lg:col-span-6', largeur: 'w-[900px]' },
]

// Le halo qui suit le pointeur prend la couleur du module, très diluée
const halo = (hex) => `color-mix(in srgb, ${hex} 9%, transparent)`
</script>
