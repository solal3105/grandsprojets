<script setup>
import { ArrowRight01Icon, RefreshIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onMounted, ref, shallowRef } from 'vue'
import { urlCarte, vitrineDe } from '@catalogue'
import BoutonTheme from '@/components/BoutonTheme.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import CarteVitrine from '@/components/cartes/CarteVitrine.vue'
import CielAerien from '@/components/cartes/CielAerien.vue'
import IndexCommunes from '@/components/cartes/IndexCommunes.vue'
import ChampCommune from '@/components/demo/ChampCommune.vue'
import { Button } from '@/components/ui/button'
import { NumberTicker } from '@/components/ui/number-ticker'
import { useSansAnimation } from '@/composables/ecran.js'
import { useEntree } from '@/composables/entree.js'
import { lireCatalogue, origineDe, phraseDe, reconnaisseur } from '@/lib/cartes/catalogue.js'
import { CREDIT_IGN, urlAerienne } from '@/lib/cartes/ciel.js'
import { urlDemo } from '@/lib/cartes/stand.js'
import { ETAPES_CONSTRUCTION, REGLE_CONSTRUCTION } from '@/lib/cartes/textes.js'
import { mesurer } from '@/lib/mesure.js'

/* Les cartes des communes (/cartes/), sur le site : la page qui montre toutes
 * les cartes construites par la démo, et la Métropole de Lyon.
 *
 * Une page qui se lit dans l'ordre de ce qu'on vient y chercher : sa commune
 * d'abord (le champ en tête, qui dit si sa carte existe et l'ouvre, ou la fait
 * construire), puis des cartes à ouvrir, comment elles se construisent, et
 * toutes les communes, filtrables par nom et par région. L'edge function
 * `cartes` a posé le titre, le JSON-LD, le contenu pour les robots et le
 * catalogue (#cartes-catalogue). L'écran du stand est PageStand.vue. */
const entree = useEntree({ pas: 0.09, depart: 0.1 })
const sansAnimation = useSansAnimation()

const catalogue = shallowRef({ villes: [], lyon: null, totaux: {} })
const charge = ref(false)
onMounted(async () => {
  catalogue.value = await lireCatalogue()
  charge.value = true
})

const toutes = computed(() => [catalogue.value.lyon, ...catalogue.value.villes].filter(Boolean))
const parSlug = computed(() => new Map(toutes.value.map((v) => [v.slug, v])))
const reconnaitre = computed(() => reconnaisseur(parSlug.value))
const exemples = computed(() => vitrineDe(catalogue.value).filter((v) => v.nom.length <= 18).map((v) => v.nom).sort(() => Math.random() - 0.5).slice(0, 10))
const totaux = computed(() => catalogue.value.totaux || {})

/* ─── La vitrine : six communes tirées au sort parmi les plus illustrées
 * (leurs photos sont le plus souvent celles des projets eux-mêmes), et
 * d'autres sur demande ─── */
const tirage = ref(0)
const vitrine = computed(() => {
  const liste = vitrineDe(catalogue.value).slice(0, 36)
  if (liste.length <= 6) return liste
  // Un mélange par tirage : « Montrer d'autres communes » en tire six autres
  const graine = tirage.value
  return liste
    .map((v, i) => ({ v, k: Math.sin((i + 1) * 9301 + graine * 49297) }))
    .sort((a, b) => a.k - b.k)
    .slice(0, 6)
    .map((x) => x.v)
})
onMounted(() => { tirage.value = Math.floor(Math.random() * 1000) })

/* ─── Ouvrir une carte, ou en faire construire une ─── */
function choisir(commune) {
  const v = reconnaitre.value(commune)
  if (v) {
    mesurer('cartes_ville_ouverte', { ville: v.slug, origine: 'recherche' })
    window.location.assign(urlCarte(v.slug))
    return
  }
  mesurer('cartes_generation_lancee', { commune: commune.code || null, population: commune.population || null, kiosk: false })
  window.location.assign(urlDemo(commune))
}
const construire = (nom) => window.location.assign(urlDemo(nom ? { nom } : null))
const ouvert = (v, origine) => mesurer('cartes_ville_ouverte', { ville: v.slug, origine })

const lyon = computed(() => catalogue.value.lyon)
const photosLyon = computed(() => (lyon.value?.fiches || []).filter((f) => f.image).slice(0, 3))
</script>

<template>
  <div class="min-h-dvh">
    <!-- L'entrée : la France vue du ciel, ses communes allumées, et le champ -->
    <section class="relative isolate flex min-h-[100svh] flex-col overflow-hidden landscape:min-h-[min(100svh,60rem)]" aria-labelledby="cartes-titre">
      <CielAerien :communes="toutes" :scintiller="charge" />
      <header data-ciel-evite class="relative z-20 flex items-center justify-between gap-3 px-5 pt-4 sm:px-8 lg:px-12 lg:pt-6">
        <div class="verre rounded-full py-2 pr-4 pl-3"><Marque /></div>
        <nav class="flex items-center gap-2" aria-label="Sur cette page">
          <a href="#communes" class="verre hidden h-11 items-center rounded-full px-4 text-sm font-medium outline-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/40 md:inline-flex">Les communes</a>
          <a href="#comment" class="verre hidden h-11 items-center rounded-full px-4 text-sm font-medium outline-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/40 md:inline-flex">Comment ça marche</a>
          <BoutonTheme class="verre size-11" />
        </nav>
      </header>

      <!-- En portrait, la France occupe le haut : le texte se pose dessous -->
      <div class="relative z-10 flex flex-1 flex-col justify-end px-5 pt-10 pb-12 sm:px-8 lg:px-12 portrait:pt-[34svh] landscape:justify-center landscape:pb-20">
        <div data-ciel-evite class="max-w-[42rem]">
          <Motion id="cartes-titre" as="h1" v-bind="entree(0)" class="text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl">
            Voyez la carte des projets de votre commune
          </Motion>
          <Motion as="p" v-bind="entree(1)" class="mt-5 max-w-[36rem] text-lg leading-relaxed text-pretty text-foreground/80 sm:text-xl">
            Tapez son nom. Si sa carte existe, elle s’ouvre. Sinon, nous lisons son site, la presse locale et les marchés publics, et elle se construit sous vos yeux en quelques minutes.
          </Motion>
          <Motion as="div" v-bind="entree(2, { flou: false })" class="relative z-30 mt-8">
            <ChampCommune
              ident="cartes-commune"
              :exemples="exemples"
              :reconnaitre="reconnaitre"
              :focus-au-depart="false"
              action="Voir la carte de cette commune"
              @choisir="choisir"
            />
          </Motion>
          <Motion v-if="totaux.communes" as="dl" v-bind="entree(3)" class="mt-9 grid grid-cols-3 gap-x-5 sm:flex sm:gap-x-10">
            <div class="flex flex-col-reverse justify-end">
              <dt class="text-sm text-foreground/70">communes ont leur carte</dt>
              <dd class="text-[1.75rem] font-semibold tracking-tight tabular-nums sm:text-4xl"><NumberTicker :value="totaux.communes" :decimal-places="0" :duration="1600" class="tracking-wider" /></dd>
            </div>
            <div class="flex flex-col-reverse justify-end">
              <dt class="text-sm text-foreground/70">projets situés</dt>
              <dd class="text-[1.75rem] font-semibold tracking-tight tabular-nums sm:text-4xl"><NumberTicker :value="totaux.projets" :decimal-places="0" :duration="2000" class="tracking-wider" /></dd>
            </div>
            <div class="flex flex-col-reverse justify-end">
              <dt class="text-sm text-foreground/70">avec leur photo</dt>
              <dd class="text-[1.75rem] font-semibold tracking-tight tabular-nums sm:text-4xl"><NumberTicker :value="totaux.illustrees" :decimal-places="0" :duration="2000" class="tracking-wider" /></dd>
            </div>
          </Motion>
        </div>
      </div>
      <p class="relative z-10 px-5 pb-3 text-right text-xs text-foreground/75 sm:px-8 lg:px-12">{{ CREDIT_IGN }}</p>
    </section>

    <main>
      <!-- Des cartes à ouvrir -->
      <section v-if="vitrine.length" class="px-5 pt-20 pb-10 sm:px-8 lg:px-12" aria-labelledby="vitrine-titre">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="max-w-2xl">
            <h2 id="vitrine-titre" class="text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-4xl">Des cartes déjà construites</h2>
            <p class="mt-3 text-lg leading-relaxed text-pretty text-muted-foreground">Chacune a été construite sans la commune, à partir de sources publiques. Ouvrez-en une : c’est ce que donnerait la vôtre.</p>
          </div>
          <Button variant="outline" class="rounded-full" @click="tirage += 1">
            <Icone :icone="RefreshIcon" class="size-4" />
            Montrer d’autres communes
          </Button>
        </div>
        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            <Motion
              v-for="(v, i) in vitrine"
              :key="v.slug"
              layout
              :initial="sansAnimation ? false : { opacity: 0, y: 24, scale: 0.97 }"
              :animate="{ opacity: 1, y: 0, scale: 1 }"
              :exit="sansAnimation ? undefined : { opacity: 0, scale: 0.97 }"
              :transition="{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: (i % 6) * 0.05 }"
            >
              <CarteVitrine :ville="v" @ouvrir="ouvert($event, 'vitrine')" />
            </Motion>
          </AnimatePresence>
        </div>
      </section>

      <!-- Comment la carte se construit -->
      <section id="comment" class="scroll-mt-6 px-5 py-16 sm:px-8 lg:px-12" aria-labelledby="comment-titre">
        <div class="rounded-[2rem] bg-foreground/[0.035] p-6 sm:p-10 lg:p-14">
          <h2 id="comment-titre" class="text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">Comment la carte se construit</h2>
          <ol class="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            <li v-for="(e, i) in ETAPES_CONSTRUCTION" :key="e.titre">
              <span class="block text-6xl leading-none font-semibold tracking-[-0.05em] text-foreground/50 tabular-nums" aria-hidden="true">{{ i + 1 }}</span>
              <p class="mt-5 text-xl font-semibold tracking-tight">{{ e.titre }}</p>
              <p class="mt-2 leading-relaxed text-pretty text-muted-foreground">{{ e.texte }}</p>
            </li>
          </ol>
          <p class="mt-10 max-w-[50ch] border-t pt-6 text-sm leading-relaxed text-pretty text-muted-foreground">{{ REGLE_CONSTRUCTION }}</p>
        </div>
      </section>

      <!-- Toutes les communes -->
      <section id="communes" class="scroll-mt-6 px-5 py-16 sm:px-8 lg:px-12" aria-labelledby="communes-titre">
        <h2 id="communes-titre" class="text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
          Les communes qui ont déjà leur carte
        </h2>
        <p class="mt-3 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">Chacune a sa page, avec la liste de ses projets et leur place sur la carte.</p>
        <div class="mt-8">
          <IndexCommunes v-if="toutes.length" :villes="toutes" :limite="24" @construire="construire" />
          <p v-else-if="charge" class="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">La liste des communes ne se charge pas pour le moment. Rechargez la page dans un instant.</p>
        </div>
      </section>

      <!-- La Métropole de Lyon : une carte alimentée pour de vrai -->
      <section v-if="lyon" class="px-5 py-16 sm:px-8 lg:px-12" aria-labelledby="lyon-titre">
        <div class="relative isolate overflow-hidden rounded-[2rem] bg-neutral-950 text-white">
          <img :src="urlAerienne(lyon.lat, lyon.lng)" alt="" loading="lazy" decoding="async" class="absolute inset-0 -z-10 size-full object-cover opacity-70">
          <div class="absolute inset-0 -z-10 bg-linear-to-r from-neutral-950/95 via-neutral-950/70 to-neutral-950/10" />
          <div class="grid grid-cols-[minmax(0,1fr)] items-center gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:p-14">
            <div>
              <p class="text-sm font-medium text-white/70">{{ origineDe(lyon) }}</p>
              <h2 id="lyon-titre" class="mt-3 text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-5xl">Ce que devient une carte alimentée pour de vrai</h2>
              <p class="mt-4 max-w-xl text-lg leading-relaxed text-pretty text-white/80">{{ phraseDe(lyon) }}</p>
              <Button as="a" :href="urlCarte(lyon.slug)" size="lg" class="mt-8 h-auto min-h-12 rounded-full bg-white px-6 py-3 text-base whitespace-normal text-neutral-950 hover:bg-white/90" @click="ouvert(lyon, 'lyon')">
                Ouvrir la carte de la Métropole de Lyon
                <Icone :icone="ArrowRight01Icon" class="size-5" />
              </Button>
            </div>
            <div v-if="photosLyon.length" class="grid grid-cols-3 gap-2">
              <span v-for="(f, i) in photosLyon" :key="f.image" class="overflow-hidden rounded-2xl bg-white/10" :class="i === 1 && 'translate-y-6'">
                <img :src="f.image" alt="" loading="lazy" decoding="async" class="aspect-[0.78] size-full object-cover">
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="px-5 pt-6 pb-14 sm:px-8 lg:px-12">
      <div class="flex flex-col gap-6 border-t pt-8 md:flex-row md:items-center md:justify-between">
        <p class="max-w-xl text-lg leading-relaxed text-pretty">
          Vous représentez une collectivité ? Nous configurons votre espace avec vous, à partir de la carte déjà construite.
        </p>
        <Button as="a" href="/#contact" size="lg" class="h-12 rounded-full px-6 text-base">Demander une démo</Button>
      </div>
      <p class="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <a href="/" class="hover:text-foreground">Open Projets</a>
        <a href="/ville/" class="hover:text-foreground">Toutes les villes</a>
        <a href="/confidentialite" class="hover:text-foreground">Confidentialité</a>
        <span>{{ CREDIT_IGN }}</span>
      </p>
    </footer>
  </div>
</template>
