<template>
  <!-- Les cinq modules, un onglet chacun, tous bâtis pareil : le constat qui
       justifie le module, trois de ses fonctions avec qui s'en sert, et la
       vraie capture de celle qu'on lit. Les fonctions défilent seules tant que
       le visiteur ne choisit pas lui-même. -->
  <section ref="racine" class="border-y border-line bg-paper py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[760px]" :delay="0.08">
        <p class="chapeau">Les modules à l'œuvre</p>
        <h2 class="titre-section mt-4">
          Ce que voient vos habitants, ce que font vos services.
          <span class="titre-suite">Un module à la fois, sur ses vrais écrans.</span>
        </h2>
      </BlurReveal>

      <TabsRoot v-model="ouvert" :unmount-on-hide="false" class="mt-12 sm:mt-14" @update:model-value="changerDeModule">
        <TabsList
          aria-label="Les cinq modules"
          class="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
        >
          <TabsTrigger
            v-for="m in modules" :key="m.key" :value="m.key"
            class="onglet group flex h-11 shrink-0 items-center gap-2.5 rounded-full border px-4 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            :class="m.key === ouvert ? 'border-line bg-white text-ink shadow-pill' : 'border-transparent text-ink-soft hover:text-ink'"
          >
            <component :is="m.icon" class="h-4 w-4" :class="m.tone.text" />
            {{ m.short }}
          </TabsTrigger>
        </TabsList>

        <TabsContent
          v-for="m in modules" :key="m.key" :value="m.key"
          class="panneau mt-8 grid gap-10 focus-visible:outline-none data-[state=inactive]:hidden sm:mt-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8"
          @mouseenter="survol = true" @mouseleave="survol = false"
        >
          <div>
            <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium" :class="m.tone.text">
              <span class="h-1.5 w-1.5 rounded-full" :class="m.tone.socle" />
              {{ m.name }}
              <span class="font-normal text-ink-muted">{{ m.side === SIDE_PUBLIC ? 'pour vos habitants' : 'pour vos services' }}</span>
            </p>
            <h3 class="mt-4 text-pretty font-heading text-[20px] font-medium leading-[1.3] tracking-[-0.015em] text-ink sm:text-[24px]">{{ m.problem }}</h3>
          </div>

          <!-- La capture : sous le texte sur téléphone, en face sur ordinateur -->
          <div class="rounded-[24px] p-2.5 sm:p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" :class="m.tone.bg">
            <SafariMockup :url="adresseAffichee(m)">
              <div class="relative aspect-[16/10] bg-white">
                <img
                  v-for="(f, i) in etapes[m.key]" :key="f.capture.src"
                  :src="`${base}${f.capture.src}`" :alt="i === etape ? f.capture.alt : ''" :aria-hidden="i !== etape"
                  width="1800" height="1125" loading="lazy" decoding="async"
                  class="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500"
                  :class="i === etape ? 'opacity-100' : 'opacity-0'"
                />
              </div>
            </SafariMockup>
          </div>

          <div>
            <ol class="border-t border-line">
              <li v-for="(f, i) in etapes[m.key]" :key="f.titre" class="relative border-b border-line">
                <button
                  type="button" class="group w-full py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  :aria-expanded="i === etape" :aria-controls="`${m.key}-fonction-${i}`"
                  @click="choisir(i)"
                >
                  <span class="block text-[13px] text-ink-muted">{{ ACTEURS[f.accueil] }}</span>
                  <span
                    class="mt-1.5 block font-heading text-[17px] font-medium leading-snug transition-colors duration-300"
                    :class="i === etape ? 'text-ink' : 'text-ink-muted group-hover:text-ink'"
                  >{{ f.titre }}</span>
                </button>
                <p v-show="i === etape" :id="`${m.key}-fonction-${i}`" class="texte -mt-1 pb-6">{{ f.texte }}</p>
                <!-- Le temps qui reste avant la fonction suivante -->
                <span
                  v-if="defile && i === etape" :key="`${m.key}-${i}`"
                  class="progression absolute -bottom-px left-0 h-px w-full origin-left" :class="[m.tone.socle, { 'en-pause': !enMarche }]"
                  aria-hidden="true" @animationend="suivante"
                />
              </li>
            </ol>
            <Bouton :to="`/${m.key}`" variante="contour" fleche class="mt-8">Voir le module {{ m.short }}</Bouton>
          </div>
        </TabsContent>
      </TabsRoot>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import Bouton from '@/components/ui/Bouton.vue'
import { useApparition } from '@/composables/useApparition.js'
import { ACTEURS, SIDE_PUBLIC, adresseAffichee, modules } from '../data/modules.js'

const base = import.meta.env.BASE_URL

// Les trois fonctions que chaque module montre ici (data/modules.js, `accueil`)
const etapes = Object.fromEntries(modules.map((m) => [m.key, m.features.filter((f) => f.accueil)]))

const ouvert = ref(modules[0].key)
const etape = ref(0)

// Le défilement : jamais au prérendu ni pour qui a coupé les animations, et
// plus du tout dès que le visiteur a choisi une fonction lui-même.
const anime = useApparition()
const choisie = ref(false)
const defile = computed(() => anime.value && !choisie.value)
const survol = ref(false)
const visible = ref(false)
const enMarche = computed(() => visible.value && !survol.value)

function changerDeModule() { etape.value = 0 }
function choisir(i) { choisie.value = true; etape.value = i }
function suivante() { etape.value = (etape.value + 1) % etapes[ouvert.value].length }

// La section défile seulement quand elle occupe le milieu de l'écran (sur
// téléphone, elle est plus haute que lui : un seuil en proportion ne serait
// jamais atteint)
const racine = ref(null)
let observateur
onMounted(() => {
  observateur = new IntersectionObserver(([e]) => { visible.value = e.isIntersecting }, { rootMargin: '-30% 0px -30% 0px' })
  observateur.observe(racine.value)
})
onBeforeUnmount(() => observateur?.disconnect())
</script>

<style scoped>
.onglet { -webkit-tap-highlight-color: transparent; }

.panneau[data-state='active'] { animation: arrivee 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes arrivee {
  from { opacity: 0; transform: translateY(8px); }
}

.progression { animation: avance 7s linear forwards; }
.progression.en-pause { animation-play-state: paused; }
@keyframes avance {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@media (prefers-reduced-motion: reduce) {
  .panneau[data-state='active'] { animation: none; }
}
</style>
