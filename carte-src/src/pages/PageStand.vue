<script setup>
import { ArrowLeft01Icon, FullScreenIcon, Grid02Icon, MinimizeScreenIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { nomDepuisSlug, vitrineDe } from '@catalogue'
import BoutonTheme from '@/components/BoutonTheme.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import CielAerien from '@/components/cartes/CielAerien.vue'
import CoucheCarte from '@/components/cartes/CoucheCarte.vue'
import CoucheGeneration from '@/components/cartes/CoucheGeneration.vue'
import IndexCommunes from '@/components/cartes/IndexCommunes.vue'
import SceneAccueil from '@/components/cartes/SceneAccueil.vue'
import SceneComment from '@/components/cartes/SceneComment.vue'
import SceneVille from '@/components/cartes/SceneVille.vue'
import ChampCommune from '@/components/demo/ChampCommune.vue'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { useSansAnimation } from '@/composables/ecran.js'
import { DUREES, useRotation } from '@/composables/cartes/rotation.js'
import { useSalon } from '@/composables/cartes/salon.js'
import { useVeille } from '@/composables/cartes/veille.js'
import { lireCatalogue, reconnaisseur } from '@/lib/cartes/catalogue.js'
import { DEMANDE, ouvrable, SALON, urlAccueil, urlDemo } from '@/lib/cartes/stand.js'
import { mesurer } from '@/lib/mesure.js'

/* L'écran du stand (/cartes/?kiosk=1) : celui auquel tout revient. Une seule
 * règle, on ne sort jamais de la page. Les scènes se relaient toutes seules
 * sur la France vue du ciel (l'accueil, des communes, comment la carte se
 * construit, la Métropole de Lyon) ; tout ce qu'un visiteur ouvre se pose en
 * COUCHE par-dessus (la saisie, la liste des communes, une carte, l'écran de
 * génération), et la veille referme chaque couche sans geste.
 *
 * En bas, toujours à la même place, la seule question de l'écran : le nom de
 * sa commune. Tablette modeste : aucun WebGL sur la page (la carte ouverte a
 * le sien, rendu à la fermeture), une image aérienne par scène, un minuteur
 * de veille par seconde. Contrat complet dans docs/cartes.md. */
const sansAnimation = useSansAnimation()

/* ─── Le catalogue ─── */
const catalogue = shallowRef({ villes: [], lyon: null, totaux: {} })
const toutes = computed(() => [catalogue.value.lyon, ...catalogue.value.villes].filter(Boolean))
const parSlug = computed(() => new Map(toutes.value.map((v) => [v.slug, v])))
const reconnaitre = computed(() => reconnaisseur(parSlug.value))
const vitrine = computed(() => vitrineDe(catalogue.value))
const exemples = computed(() => vitrine.value.filter((v) => v.nom.length <= 18).map((v) => v.nom).sort(() => Math.random() - 0.5).slice(0, 10))

/* ─── Les couches ─── */
const couche = ref(null) // la carte ouverte : { slug, nom, logo, total }
const emporter = ref(false)
const saisie = ref(false)
const saisieInitiale = ref('')
const liste = ref(false)
const generation = ref(null) // { adresse, nom }
const ouvert = computed(() => (generation.value && 'generation') || (couche.value && 'couche') || (saisie.value && 'saisie') || (liste.value && 'liste') || null)

/* ─── La rotation, sur le ciel ─── */
const ciel = ref()
const rotation = useRotation({ ciel, vitrine: () => vitrine.value, lyon: () => catalogue.value.lyon })
const { scene, programme, position, suspendue } = rotation
const surLaFrance = computed(() => scene.value.type === 'accueil' && !ouvert.value)

function reprendreSiLibre() {
  if (!ouvert.value) rotation.reprendre()
}

/* ─── Ouvrir et refermer ─── */

function ouvrirCarte(v, origine) {
  if (!ouvrable(v?.slug)) return
  rotation.arreter()
  saisie.value = false
  liste.value = false
  emporter.value = false
  const connue = parSlug.value.get(v.slug)
  couche.value = { slug: v.slug, nom: v.nom || connue?.nom || nomDepuisSlug(v.slug), logo: connue?.logo || '', total: connue?.total ?? null }
  veille.toucher()
  mesurer('cartes_ville_ouverte', { ville: v.slug, origine })
}

function fermerCarte(motif) {
  if (!couche.value) return
  const slug = couche.value.slug
  couche.value = null
  emporter.value = false
  // L'adresse ne garde pas la carte demandée par l'écran de génération
  if (DEMANDE) window.history.replaceState(null, '', urlAccueil())
  if (motif === 'veille') mesurer('cartes_retour_veille', { depuis: 'carte', ville: slug })
  reprendreSiLibre()
}

/* Le champ prend le focus dans le geste du visiteur : Android n'ouvre son
 * clavier que si le focus est donné pendant un appui, jamais après coup. */
function ouvrirSaisie(initiale = '') {
  rotation.arreter()
  liste.value = false
  saisieInitiale.value = initiale
  saisie.value = true
  veille.toucher()
}

function fermerSaisie(motif) {
  if (!saisie.value) return
  saisie.value = false
  if (motif === 'veille') mesurer('cartes_retour_veille', { depuis: 'saisie' })
  reprendreSiLibre()
}

function ouvrirListe() {
  rotation.arreter()
  liste.value = true
  veille.toucher()
}

function fermerListe(motif) {
  if (!liste.value) return
  liste.value = false
  if (motif === 'veille') mesurer('cartes_retour_veille', { depuis: 'liste' })
  reprendreSiLibre()
}

function ouvrirGeneration(commune) {
  rotation.arreter()
  saisie.value = false
  liste.value = false
  generation.value = { adresse: urlDemo(commune), nom: commune?.nom || '' }
  veille.toucher()
}

function fermerGeneration(motif) {
  if (!generation.value) return
  generation.value = null
  if (motif === 'veille') mesurer('cartes_retour_veille', { depuis: 'generation' })
  reprendreSiLibre()
}

// L'écran de génération rend la main, avec éventuellement la carte construite à ouvrir
function surRetourGeneration({ ouvrir, nom }) {
  fermerGeneration('message')
  if (ouvrable(ouvrir)) ouvrirCarte({ slug: ouvrir, nom }, 'generation')
}

function choisir(commune) {
  const v = reconnaitre.value(commune)
  if (v) {
    ouvrirCarte(v, 'recherche')
    return
  }
  mesurer('cartes_generation_lancee', { commune: commune.code || null, population: commune.population || null, kiosk: true })
  ouvrirGeneration(commune)
}

const FERMER = { couche: fermerCarte, saisie: fermerSaisie, liste: fermerListe, generation: fermerGeneration }

// Le retour du salon ferme ce qui est ouvert, du plus haut au plus bas
function reculer() {
  if (couche.value && emporter.value) emporter.value = false
  else if (ouvert.value) FERMER[ouvert.value]('salon')
}

/* ─── Le salon, la veille ─── */

const salon = useSalon({
  etat: computed(() => {
    if (couche.value && emporter.value) return { niveau: 2, titre: couche.value.nom, retour: 'Revenir à la carte' }
    if (couche.value) return { niveau: 1, titre: couche.value.nom, retour: 'Revenir aux communes', action: 'Emporter cette carte' }
    // Une construction dure plusieurs minutes sans qu'on touche l'écran : le salon ne la referme pas
    if (generation.value) return { niveau: 1, titre: generation.value.nom, retour: 'Revenir aux communes', attente: true }
    if (saisie.value || liste.value) return { niveau: 1, retour: 'Revenir aux communes' }
    return { niveau: 0 }
  }),
  reculer,
  action: () => { if (couche.value) emporter.value = !emporter.value },
})

const veille = useVeille({
  ouvert: () => ouvert.value,
  refermer: (quoi) => FERMER[quoi]?.('veille'),
  rotation,
  recharger: () => window.location.replace(urlAccueil()),
  geste: salon.geste,
  // Dans le salon, c'est lui qui revient à la vidéo, rappel compris
  active: !SALON,
})

/* ─── L'écran : plein écran, et allumé ─── */

const pleinEcranPossible = Boolean(document.fullscreenEnabled) && !SALON
const pleinEcran = ref(Boolean(document.fullscreenElement))
const suivrePleinEcran = () => { pleinEcran.value = Boolean(document.fullscreenElement) }
function basculerPleinEcran() {
  const action = document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })
  action?.catch?.(() => {})
}

let verrou = null
async function garderAllume() {
  try {
    if (navigator.wakeLock && (!verrou || verrou.released)) verrou = await navigator.wakeLock.request('screen')
  } catch { /* refusé : la tablette gère elle-même sa mise en veille */ }
}
const surVisibilite = () => { if (document.visibilityState === 'visible') garderAllume() }

onMounted(async () => {
  document.addEventListener('fullscreenchange', suivrePleinEcran)
  document.addEventListener('visibilitychange', surVisibilite)
  garderAllume()
  // Retour de l'écran de génération par l'adresse : la carte construite s'ouvre
  // tout de suite, même si le catalogue ne la connaît pas encore
  if (DEMANDE) ouvrirCarte(DEMANDE, 'generation')
  catalogue.value = await lireCatalogue()
  if (!ouvert.value) rotation.demarrer()
})
onBeforeUnmount(() => {
  rotation.arreter()
  document.removeEventListener('fullscreenchange', suivrePleinEcran)
  document.removeEventListener('visibilitychange', surVisibilite)
})

// Poignée des vérifications de mise en page : forcer une scène
window.__cartes = {
  montrer: (type, slug) => {
    const ville = type === 'ville' ? (slug ? parSlug.value.get(slug) : vitrine.value[0]) : null
    return rotation.forcer(ville ? { type: 'ville', ville } : { type })
  },
  vitrine: () => vitrine.value.map((v) => v.slug),
  arreter: () => rotation.arreter(),
}

// La nuit tombe un peu plus pour lire une scène de texte, la saisie ou la liste
const nuit = computed(() => scene.value.type === 'comment' || saisie.value || liste.value)
watch(couche, (c) => { if (!c) emporter.value = false })

const fondu = computed(() => (sansAnimation.value ? {} : {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, filter: 'blur(6px)', transition: { duration: 0.35 } },
  transition: { duration: 0.3 },
}))
const couvre = computed(() => (sansAnimation.value ? {} : {
  initial: { opacity: 0, scale: 0.985 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.985 },
  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
}))
</script>

<template>
  <div class="fixed inset-0 overflow-hidden text-foreground select-none">
    <CielAerien ref="ciel" :communes="toutes" :scintiller="surLaFrance" :nuit="nuit" />

    <div class="relative z-10 flex h-full flex-col">
      <!-- Les commandes de celui qui tient le stand, discrètes ; le salon a sa propre barre -->
      <header v-if="!SALON" data-ciel-evite class="flex shrink-0 items-center justify-between gap-3 px-[3vw] pt-[max(2.2vh,env(safe-area-inset-top))]">
        <div class="verre rounded-full py-2 pr-4 pl-3"><Marque lien="" /></div>
        <div class="flex items-center gap-2">
          <button
            v-if="pleinEcranPossible"
            type="button"
            class="verre flex size-12 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            :aria-label="pleinEcran ? 'Quitter le plein écran' : 'Passer en plein écran'"
            :aria-pressed="pleinEcran"
            @click="basculerPleinEcran"
          >
            <Icone :icone="pleinEcran ? MinimizeScreenIcon : FullScreenIcon" class="size-5" />
          </button>
          <BoutonTheme class="verre size-12" />
        </div>
      </header>

      <!-- Les scènes -->
      <main class="relative min-h-0 flex-1 px-[5vw] pt-[3vh] pb-[2vh]">
        <AnimatePresence mode="wait">
          <Motion :key="scene.cle" as="section" v-bind="fondu" class="h-full" :data-scene="scene.type" :aria-label="scene.type === 'ville' ? scene.ville.nom : undefined">
            <SceneVille v-if="scene.type === 'ville'" :ville="scene.ville" @ouvrir="ouvrirCarte(scene.ville, 'scene')" />
            <SceneComment v-else-if="scene.type === 'comment'" />
            <SceneAccueil v-else :totaux="catalogue.totaux" />
          </Motion>
        </AnimatePresence>
      </main>

      <!-- La seule question de l'écran, toujours à la même place -->
      <div data-ciel-evite class="shrink-0 px-[5vw] pb-[max(3.4vh,env(safe-area-inset-bottom))]">
        <ol v-if="programme.length" class="mb-[2.2vh] flex max-w-[52rem] gap-1.5" aria-hidden="true">
          <li v-for="(s, i) in programme" :key="i" class="h-1 flex-1 overflow-hidden rounded-full bg-foreground/15">
            <span
              v-if="i <= position"
              :key="i === position ? scene.cle : i"
              class="block h-full origin-left rounded-full bg-foreground"
              :class="i === position && !sansAnimation && 'progression'"
              :style="i === position ? { animationDuration: `${DUREES[s.type]}ms`, animationPlayState: suspendue ? 'paused' : 'running' } : undefined"
            />
          </li>
        </ol>
        <div class="flex items-stretch gap-3">
          <button
            type="button"
            class="verre relative flex h-[clamp(4rem,9vh,5.5rem)] min-w-0 flex-1 items-center gap-4 rounded-full pr-3 pl-7 text-left outline-none focus-visible:ring-4 focus-visible:ring-ring/40 landscape:max-w-[52rem]"
            aria-haspopup="dialog"
            @click="ouvrirSaisie()"
          >
            <BorderBeam v-if="!sansAnimation" :size="260" :duration="8" :border-width="2" color-from="var(--foreground)" color-to="transparent" />
            <Icone :icone="Search01Icon" class="size-7 shrink-0 text-foreground/70" />
            <span class="min-w-0 flex-1 truncate text-[clamp(1.125rem,1.7vw,1.75rem)] font-medium tracking-tight">Tapez le nom de votre commune</span>
            <span class="flex h-[78%] shrink-0 items-center rounded-full bg-primary max-sm:hidden px-[clamp(1.25rem,1.8vw,2rem)] text-[clamp(1rem,1.3vw,1.375rem)] font-semibold text-primary-foreground">Voir sa carte</span>
          </button>
          <button
            v-if="toutes.length"
            type="button"
            class="verre flex shrink-0 items-center gap-3 rounded-full px-6 text-[clamp(1rem,1.3vw,1.375rem)] font-medium outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
            aria-haspopup="dialog"
            @click="ouvrirListe"
          >
            <Icone :icone="Grid02Icon" class="size-6" />
            <span class="portrait:sr-only">Les {{ toutes.length }} cartes</span>
          </button>
        </div>
      </div>
    </div>

    <!-- La saisie : le champ en haut, le clavier de la tablette en bas, les propositions entre les deux -->
    <AnimatePresence>
      <Motion v-if="saisie" key="saisie" as="div" v-bind="couvre" class="fixed inset-0 z-30 flex flex-col bg-background/85 px-[5vw] pt-[max(4vh,env(safe-area-inset-top))] backdrop-blur-2xl" role="dialog" aria-modal="true" aria-labelledby="saisie-titre">
        <div class="flex items-center justify-between gap-4">
          <h2 id="saisie-titre" class="text-[clamp(1.75rem,3vw,3rem)] leading-tight font-semibold tracking-[-0.03em]">Tapez le nom de votre commune</h2>
          <Button v-if="!SALON" variant="outline" size="lg" class="verre h-12 shrink-0 rounded-full border-0 px-5 text-base" @click="fermerSaisie('bouton')">
            <Icone :icone="ArrowLeft01Icon" class="size-5" />
            Revenir à l’accueil
          </Button>
        </div>
        <p class="mt-[1.6vh] max-w-[52rem] text-[clamp(1rem,1.3vw,1.375rem)] leading-snug text-pretty text-foreground/75">
          Si sa carte existe déjà, elle s’ouvre. Sinon, nous la construisons devant vous : trois minutes pour un village, jusqu’à huit pour une métropole.
        </p>
        <div class="mt-[3vh] max-w-[52rem]">
          <ChampCommune
            ident="stand-commune"
            :exemples="exemples"
            :initial="saisieInitiale"
            :reconnaitre="reconnaitre"
            action="Voir la carte de cette commune"
            @choisir="choisir"
          />
        </div>
      </Motion>
    </AnimatePresence>

    <!-- Toutes les communes -->
    <AnimatePresence>
      <Motion v-if="liste" key="liste" as="div" v-bind="couvre" class="fixed inset-0 z-30 flex flex-col bg-background/90 backdrop-blur-2xl" role="dialog" aria-modal="true" aria-labelledby="liste-titre">
        <div class="flex shrink-0 items-center justify-between gap-4 px-[5vw] pt-[max(4vh,env(safe-area-inset-top))] pb-4">
          <h2 id="liste-titre" class="text-[clamp(1.75rem,3vw,3rem)] leading-tight font-semibold tracking-[-0.03em]">Les communes qui ont déjà leur carte</h2>
          <Button v-if="!SALON" variant="outline" size="lg" class="h-12 shrink-0 rounded-full px-5 text-base" @click="fermerListe('bouton')">
            <Icone :icone="ArrowLeft01Icon" class="size-5" />
            Revenir à l’accueil
          </Button>
        </div>
        <div class="defilement min-h-0 flex-1 overflow-y-auto px-[5vw] pb-10">
          <IndexCommunes :villes="toutes" stand @ouvrir="ouvrirCarte($event, 'liste')" @construire="ouvrirSaisie" />
        </div>
      </Motion>
    </AnimatePresence>

    <!-- Une carte ouverte -->
    <AnimatePresence>
      <Motion v-if="couche" key="couche" as="div" v-bind="couvre" class="fixed inset-0 z-40">
        <CoucheCarte v-model:emporter="emporter" :ville="couche" :salon="SALON" @fermer="fermerCarte('bouton')" @cadre="veille.brancher" />
      </Motion>
    </AnimatePresence>

    <!-- La construction d'une nouvelle carte -->
    <CoucheGeneration v-if="generation" :adresse="generation.adresse" @retour="surRetourGeneration" @cadre="veille.brancher" />

    <!-- Le rappel avant le retour à l'accueil : discret, et un geste suffit -->
    <AnimatePresence>
      <Motion
        v-if="veille.rappel.value"
        key="rappel"
        as="p"
        role="status"
        class="verre fixed bottom-[3vh] left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full px-6 py-3.5 text-[clamp(1rem,1.25vw,1.25rem)]"
        :initial="sansAnimation ? false : { opacity: 0, y: 16 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="sansAnimation ? undefined : { opacity: 0, y: 16 }"
      >
        L’écran revient à l’accueil dans <b class="tabular-nums">{{ veille.rappel.value }}</b> s. Touchez l’écran pour rester.
      </Motion>
    </AnimatePresence>
  </div>
</template>

<style scoped>
.progression { animation: remplir linear forwards; }
@keyframes remplir {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
</style>
