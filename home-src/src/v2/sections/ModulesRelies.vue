<template>
  <section class="py-24 sm:py-32">
    <div class="conteneur grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
      <div>
        <BlurReveal :delay="0.08">
          <p class="chapeau">Une plateforme</p>
          <h2 class="titre-section mt-4">
            Une seule carte, partagée par tous.
            <span class="titre-suite">Ce qu'un module produit, les autres s'en servent.</span>
          </h2>
        </BlurReveal>

        <ul class="mt-10 divide-y divide-line border-y border-line">
          <li v-for="s in liens" :key="s.texte" class="flex gap-4 py-5">
            <span class="mt-1.5 flex shrink-0 -space-x-1">
              <span v-for="m in s.modules" :key="m.key" class="h-2.5 w-2.5 rounded-full ring-2 ring-white" :class="m.tone.socle" />
            </span>
            <p class="texte">{{ s.texte }}</p>
          </li>
        </ul>
      </div>

      <!-- Le schéma : les cinq modules à gauche, la plateforme au centre, ceux
           qui s'en servent à droite. Les traits lumineux suivent le chemin de
           l'information. -->
      <div ref="conteneur" class="relative mx-auto flex w-full max-w-[560px] items-center justify-between gap-4 rounded-[28px] border border-line bg-paper px-5 py-10 sm:px-10 sm:py-14" role="img" aria-label="Les cinq modules alimentent une même plateforme, consultée par les habitants, les services et les entreprises de travaux.">
        <div class="relative z-10 flex flex-col gap-4 sm:gap-5">
          <span
            v-for="(m, i) in modules" :key="m.key"
            :ref="(el) => (noeudsModules[i] = el)"
            class="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white shadow-pill sm:h-12 sm:w-12"
            :title="m.name"
          >
            <component :is="m.icon" class="h-[18px] w-[18px]" :class="m.tone.text" />
          </span>
        </div>

        <span ref="centre" class="relative z-10 flex h-20 w-20 items-center justify-center rounded-[22px] border border-line bg-white shadow-flottant sm:h-24 sm:w-24">
          <img :src="`${base}img/logos/square_color.png`" alt="" width="256" height="243" class="h-11 w-11 object-contain sm:h-12 sm:w-12" />
        </span>

        <div class="relative z-10 flex flex-col gap-7 sm:gap-9">
          <span v-for="(p, i) in publics" :key="p.nom" class="flex items-center gap-3">
            <span :ref="(el) => (noeudsPublics[i] = el)" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white shadow-pill sm:h-12 sm:w-12">
              <component :is="p.icon" class="h-[18px] w-[18px] text-ink" />
            </span>
            <span class="hidden w-[92px] text-[13px] leading-tight text-ink-soft sm:block">{{ p.nom }}</span>
          </span>
        </div>

        <template v-if="monte">
          <AnimatedBeam
            v-for="(m, i) in modules" :key="m.key"
            :container-ref="conteneur" :from-ref="noeudsModules[i]" :to-ref="centre"
            :curvature="(2 - i) * 28" :gradient-start-color="m.teinte" :gradient-stop-color="m.teinte"
            :duration="5" :delay="i * 0.4"
          />
          <AnimatedBeam
            v-for="(p, i) in publics" :key="p.nom"
            :container-ref="conteneur" :from-ref="centre" :to-ref="noeudsPublics[i]"
            :curvature="(1 - i) * -24" gradient-start-color="#0B0B0C" gradient-stop-color="#6B6B70"
            :duration="5" :delay="2 + i * 0.4"
          />
        </template>
      </div>
    </div>
  </section>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { Building2, HardHat, Users } from 'lucide-vue-next'
import AnimatedBeam from '@/components/inspira/AnimatedBeam.vue'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import { modules, moduleByKey } from '../data/modules.js'

const base = import.meta.env.BASE_URL
const conteneur = ref(null)
const centre = ref(null)
const noeudsModules = ref([])
const noeudsPublics = ref([])
const monte = ref(false)
onMounted(async () => { await nextTick(); monte.value = true })

const publics = [
  { nom: 'Vos habitants, sans compte', icon: Users },
  { nom: 'Vos services et vos élus', icon: Building2 },
  { nom: 'Les entreprises de travaux', icon: HardHat },
]

// Trois liens réels entre modules, repris de data/modules.js
const { carte, participer, chantiers, travaux } = moduleByKey
const liens = [
  { modules: [participer, carte], texte: "Les signalements de vos habitants s'affichent par-dessus vos projets, sur la même carte, sans que l'une des couches remplace l'autre." },
  { modules: [chantiers, travaux], texte: "Les entreprises déposent leurs demandes de voirie dans Chantiers, et ce qui est autorisé a vocation à s'afficher du côté des habitants." },
  { modules: [participer, travaux], texte: "Un signalement qui concerne un chantier en cours se dépose sur la même carte que lui, au lieu d'arriver dans une boîte à part." },
]
</script>
