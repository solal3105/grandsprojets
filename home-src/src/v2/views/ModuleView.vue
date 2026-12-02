<template>
  <div v-if="mod" :style="{ '--teinte': mod.teinte }">
    <!-- Ouverture : la couleur du module, un halo et rien d'autre -->
    <section class="relative overflow-hidden pt-28 sm:pt-36">
      <div class="halo pointer-events-none absolute inset-x-0 top-0 h-[760px]" aria-hidden="true" />
      <div class="conteneur relative">
        <router-link to="/#modules" class="inline-flex items-center gap-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink">
          <ArrowLeft class="h-3.5 w-3.5" />
          Les cinq modules
        </router-link>

        <BlurReveal ouverture class="mt-10 max-w-[900px]" :delay="0.08">
          <p class="flex items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg" :class="mod.tone.bg">
              <component :is="mod.icon" class="h-4 w-4" :class="mod.tone.text" />
            </span>
            <!-- Le nom et son public dans un même texte : sur un téléphone, le
                 public passe à la ligne sous le nom au lieu de former une colonne. -->
            <span class="leading-snug">
              <span class="font-heading text-[16px] font-medium" :class="mod.tone.text">{{ mod.name }}</span>
              <span class="whitespace-nowrap text-[13px] text-ink-muted"> · {{ mod.side === SIDE_PUBLIC ? 'pour vos habitants' : 'pour vos services' }}</span>
            </span>
          </p>
          <h1 class="titre-page mt-7">{{ mod.h1 }}</h1>
          <p class="texte-intro mt-7 max-w-[640px]">{{ mod.tagline }}</p>
          <div class="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Bouton :to="CONTACT_ANCRE" taille="lg" fleche>Demander une démo</Bouton>
            <Bouton v-if="mod.live" :href="mod.live.url" variante="contour" taille="lg">{{ mod.live.label }}</Bouton>
            <Bouton v-if="mod.aussi" :href="mod.aussi.url" variante="contour" taille="lg">{{ mod.aussi.label }}</Bouton>
          </div>
          <p v-if="mod.note" class="mt-5 max-w-[560px] text-[13px] leading-relaxed text-ink-muted">{{ mod.note }}</p>
        </BlurReveal>

        <ContainerScroll class="relative mx-auto mt-16 sm:mt-20" :angle="12">
          <div class="relative">
            <div class="relative rounded-[16px] bg-white p-1.5 shadow-cadre">
              <SafariMockup :url="urlAffichee" :src="`${base}${mod.capture.src}`" :alt="mod.capture.alt" :width="mod.capture.largeur" :height="mod.capture.hauteur" loading="eager" />
              <BorderBeam :size="260" :duration="14" :color-from="mod.teinte" color-to="#ffffff" />
            </div>
            <div v-if="mobiles[mod.key]" class="absolute -bottom-10 -right-4 hidden w-[19%] drop-shadow-telephone md:block lg:-right-10">
              <IphoneMockup :src="`${base}${mobiles[mod.key].src}`" :alt="mobiles[mod.key].alt" />
            </div>
          </div>
        </ContainerScroll>
      </div>
    </section>

    <!-- Le problème, puis ce que le module en fait -->
    <section class="py-24 sm:py-32">
      <div class="conteneur grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <p class="chapeau">Le constat</p>
          <p class="titre-bloc mt-4">{{ mod.problem }}</p>
        </div>
        <div class="lg:pt-10">
          <p class="texte-intro">{{ mod.produces }}</p>
          <ul class="mt-8 space-y-3">
            <li v-for="p in mod.habitant" :key="p" class="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
              <Check class="mt-1 h-4 w-4 shrink-0" :class="mod.tone.text" />
              {{ p }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Le film du module, tourné sur une maquette de ville : la vidéo
           n'est demandée qu'au clic. -->
      <div v-if="film" class="conteneur mt-20 sm:mt-24">
        <LecteurVideo
          :key="mod.key"
          class="mx-auto max-w-[1040px]"
          :src="film.fichier"
          :affiche="film.affiche"
          :sous-titres="film.sousTitres"
          :duree="film.duree"
          :titre="`${mod.name}, le film du module`"
          libelle="Regarder le film du module"
          mention="sous-titré"
          evenement="video_module_lancee"
          :proprietes="{ module: mod.key }"
        />
      </div>
    </section>

    <!-- Les fonctions : la liste défile à gauche, la capture de celle qu'on lit
         reste à l'écran à droite. Sur téléphone, chaque fonction porte la
         sienne. -->
    <section class="border-t border-line bg-paper py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">Les fonctions</p>
          <h2 class="titre-section mt-4">
            Ce que fait le module.
            <span class="titre-suite">Chaque capture vient du produit, sur nos espaces de démonstration.</span>
          </h2>
        </div>

        <div class="mt-16 grid gap-16 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16">
          <ol class="space-y-16 lg:space-y-0">
            <li
              v-for="(f, i) in mod.features" :key="f.titre"
              :ref="(el) => (blocs[i] = el)"
              :data-index="i"
              class="lg:flex lg:min-h-[64vh] lg:flex-col lg:justify-center"
            >
              <!-- La fonction lue porte un trait à la couleur du module ; les
                   autres restent lisibles, leur titre passe seulement en gris. -->
              <div class="relative lg:pl-7">
                <span class="absolute inset-y-0 left-0 hidden w-0.5 rounded-full transition-colors duration-500 lg:block" :class="i === actif ? mod.tone.socle : 'bg-line'" aria-hidden="true" />
                <span class="font-heading text-[13px] font-medium tabular-nums" :class="mod.tone.text">{{ String(i + 1).padStart(2, '0') }}</span>
                <h3 class="mt-3 font-heading text-[24px] font-medium leading-[1.2] tracking-[-0.02em] transition-colors duration-500" :class="i === actif ? 'text-ink' : 'text-ink lg:text-ink-muted'">{{ f.titre }}</h3>
                <p class="texte mt-4">{{ f.texte }}</p>
                <ul class="mt-5 space-y-2.5">
                  <li v-for="p in f.points" :key="p" class="flex gap-3 text-[14px] leading-relaxed text-ink-muted">
                    <span class="mt-2 h-1 w-1 shrink-0 rounded-full" :class="mod.tone.socle" />
                    {{ p }}
                  </li>
                </ul>
              </div>
              <div class="mt-8 lg:hidden">
                <SafariMockup :src="`${base}${f.capture.src}`" :alt="f.capture.alt" :width="f.capture.largeur" :height="f.capture.hauteur" />
              </div>
            </li>
          </ol>

          <div class="hidden lg:block">
            <div class="sticky top-[max(96px,calc(50vh-280px))]">
              <div class="relative rounded-[16px] bg-white p-1.5 shadow-cadre">
                <SafariMockup :url="urlAffichee">
                  <div class="relative aspect-[16/10]">
                    <img
                      v-for="(f, i) in mod.features" :key="f.capture.src"
                      :src="`${base}${f.capture.src}`" :alt="i === actif ? f.capture.alt : ''" loading="lazy"
                      class="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500"
                      :class="i === actif ? 'opacity-100' : 'opacity-0'"
                    />
                  </div>
                </SafariMockup>
              </div>
              <!-- La progression : une marque par fonction -->
              <div class="mt-6 flex items-center gap-1.5" aria-hidden="true">
                <span
                  v-for="(f, i) in mod.features" :key="f.titre"
                  class="h-1 rounded-full transition-all duration-500"
                  :class="i === actif ? ['w-8', mod.tone.socle] : 'w-3 bg-black/10'"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Le module en direct, quand il a un espace public à ouvrir -->
    <section v-if="showcases[mod.showcase]" class="py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">En direct</p>
          <h2 class="titre-section mt-4">
            Essayez-le ici.
            <span class="titre-suite">Ce cadre ouvre le produit lui-même, pas une reproduction.</span>
          </h2>
        </div>
        <div class="mx-auto mt-14 max-w-[1080px]">
          <component :is="showcases[mod.showcase]" :key="mod.key" :module-key="mod.key" />
        </div>
      </div>
    </section>

    <!-- Les autres modules, et ce qui les relie à celui-ci -->
    <section v-if="autresModules.length" class="border-t border-line py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">Avec les autres modules</p>
          <h2 class="titre-section mt-4">{{ mod.titres.combine }}.</h2>
          <p class="texte-intro mt-6">{{ mod.linkedTo }}</p>
        </div>
        <div class="mt-14 grid gap-4 sm:grid-cols-2">
          <CardSpotlight
            v-for="autre in autresModules" :key="autre.key"
            :as="RouterLink" :to="`/${autre.key}`"
            :gradient-color="`color-mix(in srgb, ${autre.teinte} 9%, transparent)`"
            class="rounded-[20px] border border-line bg-white transition-colors hover:border-black/10"
            slot-class="flex flex-col gap-5 p-7"
          >
            <span class="flex items-center gap-2.5">
              <span class="flex h-8 w-8 items-center justify-center rounded-lg" :class="autre.tone.bg">
                <component :is="autre.icon" class="h-4 w-4" :class="autre.tone.text" />
              </span>
              <span class="font-heading text-[16px] font-medium" :class="autre.tone.text">{{ autre.name }}</span>
              <ArrowRight class="ml-auto h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5" />
            </span>
            <p class="text-[15px] leading-relaxed text-ink-soft">{{ autre.lien }}</p>
          </CardSpotlight>
        </div>
      </div>
    </section>

    <DemoChoice />
    <ContactBlock />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Check } from 'lucide-vue-next'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import BorderBeam from '@/components/inspira/BorderBeam.vue'
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import ContainerScroll from '@/components/inspira/ContainerScroll.vue'
import IphoneMockup from '@/components/inspira/IphoneMockup.vue'
import SafariMockup from '@/components/inspira/SafariMockup.vue'
import Bouton from '@/components/ui/Bouton.vue'
import LecteurVideo from '@/components/ui/LecteurVideo.vue'
import DemoChoice from '../components/DemoChoice.vue'
import ContactBlock from '../components/ContactBlock.vue'
import { modules, moduleByKey, SIDE_PUBLIC } from '../data/modules.js'
import { mobiles } from '../data/vitrine.js'
import { filmsModules } from '../data/filmsModules.js'
import { CONTACT_ANCRE } from '../data/nav.js'
import { showcases } from '../components/showcases/index.js'

const base = import.meta.env.BASE_URL
const route = useRoute()
const router = useRouter()

// La clé du module vient de la route (meta.moduleKey) : /carte, /travaux...
const mod = computed(() => moduleByKey[route.meta.moduleKey] || null)
// Un film peut rester réservé à l'écran de salon (`pageDuModule: false`)
const film = computed(() => {
  const f = filmsModules[mod.value?.key]
  return f && f.pageDuModule !== false ? f : null
})
if (!mod.value) router.replace('/')

// L'adresse affichée dans la barre du navigateur dessiné : celle de l'espace
// de démonstration quand il y en a un, sinon le nom du module.
const urlAffichee = computed(() => (mod.value?.live?.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || mod.value?.name)

/* Les autres modules, dans l'ordre du catalogue, chacun avec la phrase qui le
 * relie à celui qu'on lit. */
const autresModules = computed(() => {
  const courant = mod.value
  if (!courant) return []
  return modules
    .filter((m) => m.key !== courant.key)
    .map((m) => ({ ...m, lien: courant.synergies.find((s) => s.vers === m.key)?.texte }))
    .filter((m) => m.lien)
})

/* La fonction lue : celle dont le bloc croise le milieu de l'écran. */
const blocs = ref([])
const actif = ref(0)
let observateur
function observer() {
  observateur?.disconnect()
  observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((e) => { if (e.isIntersecting) actif.value = Number(e.target.dataset.index) })
  }, { rootMargin: '-50% 0px -50% 0px' })
  blocs.value.filter(Boolean).forEach((b) => observateur.observe(b))
}
onMounted(observer)
watch(() => route.meta.moduleKey, async () => { actif.value = 0; blocs.value = []; await nextTick(); observer() })
onBeforeUnmount(() => observateur?.disconnect())
</script>

<style scoped>
.halo {
  background:
    radial-gradient(ellipse 55% 50% at 85% 0%, color-mix(in srgb, var(--teinte) 10%, transparent), transparent 70%),
    radial-gradient(ellipse 40% 40% at 10% 10%, color-mix(in srgb, var(--teinte) 5%, transparent), transparent 70%);
}
</style>
