<template>
  <!-- Les cinq modules, un onglet chacun, tous bâtis pareil : le constat qui
       justifie le module, trois de ses fonctions, et la
       vraie capture de celle qu'on lit. Les fonctions défilent seules tant que
       le visiteur ne choisit pas lui-même. -->
  <section ref="racine" class="border-y border-line bg-paper py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[760px]" :delay="0.08">
        <h2 class="titre-section">
          Ce que fait chaque module, écran par écran.
        </h2>
      </BlurReveal>

      <TabsRoot v-model="ouvert" :unmount-on-hide="false" class="mt-12 sm:mt-14" @update:model-value="changerDeModule">
        <TabsList
          aria-label="Les cinq modules"
          class="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
        >
          <TabsTrigger
            v-for="m in modules" :key="m.key" :value="m.key"
            class="onglet group flex h-11 shrink-0 items-center gap-2.5 rounded-full border px-4 text-petit font-medium transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ink/30"
            :class="m.key === ouvert ? 'border-line bg-white text-ink shadow-pill' : 'border-transparent text-ink-soft hover:text-ink'"
          >
            <Icone :icone="m.icon" class="h-4 w-4" :class="m.tone.text" />
            {{ m.short }}
          </TabsTrigger>
        </TabsList>

        <TabsContent
          v-for="m in modules" :key="m.key" :value="m.key"
          class="panneau mt-8 grid gap-10 focus-visible:outline-hidden data-[state=inactive]:hidden sm:mt-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8"
          @mouseenter="survol = true" @mouseleave="survol = false"
        >
          <!-- Le constat, une phrase par ligne : une phrase ne commence jamais
               en bout de ligne. -->
          <h3 class="font-heading text-[20px] font-medium leading-[1.3] tracking-[-0.015em] text-ink sm:text-[24px]">
            <span v-for="p in phrases(m.problem)" :key="p" class="block text-pretty">{{ p }}</span>
          </h3>

          <!-- La capture : sous le texte sur téléphone, en face sur ordinateur -->
          <div class="rounded-[24px] p-2.5 sm:p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" :class="m.tone.bg">
            <SafariMockup :url="adresseAffichee(m)">
              <CapturesEmpilees :fonctions="etapes[m.key]" :active="m.key === ouvert ? etape : 0" />
            </SafariMockup>
          </div>

          <div>
            <ol class="border-t border-line">
              <li v-for="(f, i) in etapes[m.key]" :key="f.titre" class="relative border-b border-line">
                <button
                  type="button" class="group w-full py-5 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ink/30"
                  :aria-pressed="i === etape"
                  @click="choisir(i)"
                >
                  <span
                    class="block font-heading text-accroche font-medium leading-snug transition-colors duration-300"
                    :class="i === etape ? 'text-ink' : 'text-ink-muted group-hover:text-ink'"
                  >{{ f.titre }}</span>
                </button>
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
import Icone from '@/components/Icone.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import Bouton from '@/components/Bouton.vue'
import CapturesEmpilees from '../components/CapturesEmpilees.vue'
import { useApparition } from '@/composables/useApparition.js'
import { adresseAffichee, modules } from '../data/modules.js'

// Les trois fonctions que chaque module montre ici (data/modules.js, `accueil`)
const etapes = Object.fromEntries(modules.map((m) => [m.key, m.features.filter((f) => f.accueil)]))

// Un texte coupé en phrases, chacune sur sa ligne
const phrases = (texte) => texte.split(/(?<=[.?!])\s+/)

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
