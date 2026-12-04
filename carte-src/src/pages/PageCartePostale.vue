<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { useElementSize, useWindowSize } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  AlertCircleIcon, Download04Icon, Loading03Icon, PrinterIcon,
} from '@hugeicons/core-free-icons'
import Annee from '@/components/carte-postale/Annee.vue'
import CartePostale from '@/components/carte-postale/CartePostale.vue'
import Frise from '@/components/carte-postale/Frise.vue'
import RechercheLieu from '@/components/carte-postale/RechercheLieu.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useSansAnimation } from '@/composables/ecran.js'
import { useEntree } from '@/composables/entree.js'
import { zoomDuLieu } from '@/lib/carte-postale/adresse.js'
import { composer, imprimer, nomDuFichier, tailleImage, telecharger } from '@/lib/carte-postale/composer.js'
import {
  EPOQUES, EPOQUE_DE_DEPART, accroche, anneeAffichee, epoque, inscription, suggestions,
} from '@/lib/carte-postale/epoques.js'
import { Scene, webglDisponible } from '@/lib/carte-postale/scene.js'
import { mesurer } from '@/lib/mesure.js'

/* La carte postale : un outil de salon. On cherche la commune d'un visiteur,
 * la carte plonge dessus, on remonte le temps sur les fonds de l'IGN, on
 * cadre, on écrit l'inscription, on imprime sur place (100 x 148 mm), ou on
 * télécharge l'image. Aucune route serveur, aucune clé : les fonds viennent
 * de la Géoplateforme, la recherche de son géocodage.
 *
 * Un studio sombre, quel que soit le thème du site : la carte postale y est
 * le seul objet éclairé. Derrière elle, la même carte, floutée, remplit
 * l'écran, et l'année de l'époque roule en très grand. */
const ANNEE = new Date().getFullYear()
const sansAnimation = useSansAnimation()
const entree = useEntree({ pas: 0.07, depart: 0.25 })
const RESSORT_PUPITRE = { type: 'spring', bounce: 0, duration: 0.9 }

const lieu = ref(null)
const epoqueId = ref('cassini')
const vides = ref([])
const modele = ref('periode')
const texteLibre = ref('')
const vue = ref('incline')
const bandeau = ref(true)
const occupe = ref('')
const erreur = ref('')
const webgl = webglDisponible()

const choisie = computed(() => epoque(epoqueId.value))
const commune = computed(() => lieu.value?.commune.nom || '')
const enAttente = computed(() => !lieu.value)
const texteAccroche = computed(() => accroche(lieu.value ? choisie.value : null, ANNEE))
const propositions = computed(() => suggestions(commune.value, choisie.value, ANNEE).slice(0, 4))
// L'inscription suit le lieu et l'époque tant qu'elle vient d'un modèle ; une saisie la fige
const texteInscription = computed({
  get: () => (modele.value ? inscription(commune.value, choisie.value, modele.value, ANNEE) : texteLibre.value),
  set: (v) => {
    modele.value = null
    texteLibre.value = v
  },
})
const sansImageIci = computed(() => !enAttente.value && vides.value.includes(epoqueId.value))

// La scène et sa place

// La carte postale prend la plus grande taille que la scène lui laisse, sans
// dépasser 560 px de large ; sur un écran étroit, la page défile et elle se
// règle sur la largeur
const { width: largeurFenetre } = useWindowSize()
const large = computed(() => largeurFenetre.value >= 1024)
const plateau = ref()
const { width: largeurPlateau, height: hauteurPlateau } = useElementSize(plateau)
const largeurCarte = computed(() => {
  if (!large.value) return Math.round(Math.min(largeurFenetre.value - 56, 380))
  const l = Math.min(largeurPlateau.value * 0.64, (hauteurPlateau.value - 40) / 1.48, 560)
  return Math.round(Math.max(220, l || 380))
})

const carte = ref()
const fond = ref()
let scene = null

onMounted(() => {
  if (!webgl) return
  scene = new Scene(carte.value.carte, fond.value, { calme: sansAnimation.value })
  scene.accueillir('cassini')
  scene.gestesDansLaPage(!large.value)
})
onBeforeUnmount(() => scene?.detruire())
watch(large, (oui) => scene?.gestesDansLaPage(!oui))

// Le lieu, l'époque, le point de vue

let verification = 0
/** Dit, une fois la carte posée, si l'époque montre quelque chose à cet endroit. */
async function verifierCouverture() {
  if (!scene || enAttente.value) return
  const moi = ++verification
  const id = epoqueId.value
  const visible = await scene.montreQuelqueChose()
  if (moi !== verification) return
  vides.value = visible ? vides.value.filter((v) => v !== id) : [...new Set([...vides.value, id])]
}

const sectionScene = ref()
async function choisirLieu(l) {
  const premiere = !lieu.value
  lieu.value = l
  vides.value = []
  erreur.value = ''
  mesurer('postcard_place_chosen', { commune: l.commune.nom, insee: l.commune.code, type: l.type })
  if (!scene) return
  if (premiere) epoqueId.value = EPOQUE_DE_DEPART
  scene.aller({ lng: l.lng, lat: l.lat, zoom: zoomDuLieu(l), epoque: choisie.value, vue: premiere ? vue.value : null })
  verifierCouverture()
  // Sur un écran étroit, on descend voir la carte plonger
  if (!large.value) {
    await nextTick()
    sectionScene.value?.scrollIntoView({ behavior: sansAnimation.value ? 'auto' : 'smooth', block: 'start' })
  }
}

watch(epoqueId, (id) => {
  if (!scene) return
  scene.poser(epoque(id))
  verifierCouverture()
})

function choisirEpoque(id) {
  if (id === epoqueId.value) return
  epoqueId.value = id
  mesurer('postcard_era_chosen', { epoque: id })
}

// Les flèches du clavier changent d'époque, sauf dans un champ ou un groupe de boutons qui s'en sert
function surTouche(e) {
  if (enAttente.value || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
  if (e.target.closest?.('input, textarea, [role="radiogroup"], [data-slot="toggle-group"], [role="listbox"]')) return
  const i = EPOQUES.findIndex((x) => x.id === epoqueId.value)
  const suivante = EPOQUES[Math.min(EPOQUES.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)))]
  if (suivante) {
    e.preventDefault()
    choisirEpoque(suivante.id)
  }
}
onMounted(() => document.addEventListener('keydown', surTouche))
onBeforeUnmount(() => document.removeEventListener('keydown', surTouche))

function changerVue(v) {
  if (!v || v === vue.value) return
  vue.value = v
  scene?.angle(v)
}

// La sortie

const sortie = ref()
/** L'image au format du papier ; pendant le rendu, la carte reste immobile et à plat. */
async function fabriquer(geste) {
  if (occupe.value || !scene) return null
  occupe.value = geste
  erreur.value = ''
  carte.value.declencher()
  try {
    const image = await scene.capturer(tailleImage(bandeau.value))
    // Une carte postale sans sa photo n'en est pas une : mieux vaut le dire
    if (!image) {
      erreur.value = "L'image de la carte n'a pas pu être lue. Attendez que la carte soit chargée, puis réessayez."
      return null
    }
    return await composer({ image, inscription: texteInscription.value.trim(), accroche: texteAccroche.value, bandeau: bandeau.value })
  } catch (e) {
    console.error('[carte-postale] préparation impossible :', e)
    erreur.value = "La carte postale n'a pas pu être préparée. Rechargez la page, puis réessayez."
    return null
  } finally {
    occupe.value = ''
    carte.value?.relacher()
  }
}

const mesureSortie = () => ({ commune: commune.value, insee: lieu.value?.commune.code, epoque: epoqueId.value, bandeau: bandeau.value })

async function lancerImpression() {
  const image = await fabriquer('impression')
  if (!image) return
  try {
    await imprimer(image, sortie.value)
    mesurer('postcard_printed', mesureSortie())
  } catch (e) {
    console.error('[carte-postale] impression impossible :', e)
    erreur.value = "L'impression n'a pas pu démarrer. Réessayez, ou téléchargez l'image."
  }
}

async function lancerTelechargement() {
  const image = await fabriquer('image')
  if (!image) return
  telecharger(image, nomDuFichier(commune.value, choisie.value?.annee))
  mesurer('postcard_downloaded', mesureSortie())
}

const SECTION = 'space-y-3'
const TITRE_SECTION = 'text-sm font-medium'
</script>

<template>
  <div class="relative min-h-dvh overflow-x-clip bg-background text-foreground lg:h-dvh lg:overflow-hidden print:hidden">
    <!-- Le paysage : la même carte que la carte postale, floutée, un cran plus large -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div ref="fond" class="absolute -inset-12 scale-105 brightness-[0.58] blur-[6px] saturate-[0.55]" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_38%_48%,transparent_25%,rgb(7_9_14/0.78)_88%)]" />
    </div>

    <div class="relative flex flex-col gap-4 p-4 sm:p-6 lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-0 lg:p-6">
      <Motion as="header" v-bind="entree(0)" class="order-first flex min-h-11 min-w-0 items-center gap-3 lg:col-start-1 lg:row-start-1">
        <Marque class="shrink-0 whitespace-nowrap" />
        <span class="h-5 w-px shrink-0 bg-foreground/20" aria-hidden="true" />
        <span class="shrink-0 text-sm text-muted-foreground" :class="commune && 'max-sm:hidden'">Carte postale</span>
        <AnimatePresence mode="wait">
          <Motion
            v-if="commune"
            :key="commune"
            as="span"
            class="truncate text-sm font-semibold"
            :initial="sansAnimation ? false : { opacity: 0, y: 8 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -8 }"
            :transition="{ duration: 0.35 }"
          >
            {{ commune }}
          </Motion>
        </AnimatePresence>
      </Motion>

      <!-- La scène : la carte postale sur sa grande année, puis la frise -->
      <section ref="sectionScene" class="flex min-h-0 scroll-mt-4 flex-col lg:col-start-1 lg:row-start-2" aria-label="La carte postale">
        <div ref="plateau" class="relative flex min-h-0 flex-1 items-center justify-center py-10 lg:py-4">
          <!-- La grande année de l'époque, derrière la carte ; un téléphone n'en verrait que des éclats -->
          <div class="pointer-events-none absolute inset-0 hidden items-center justify-center overflow-hidden sm:flex" aria-hidden="true">
            <Annee
              :annee="anneeAffichee(choisie, ANNEE)"
              :sans-animation="sansAnimation"
              class="text-[min(38vw,20rem)] font-semibold tracking-[-0.04em] text-foreground/[0.11] [mask-image:linear-gradient(to_bottom,black_25%,transparent_92%)] lg:text-[min(24vw,46vh)]"
            />
          </div>
          <CartePostale
            ref="carte"
            :largeur="largeurCarte"
            :attente="enAttente"
            :bandeau="bandeau"
            :inscription="texteInscription"
            :accroche="texteAccroche"
            :balayage="enAttente ? '' : epoqueId"
            :sans-animation="sansAnimation"
          />
          <p v-if="!webgl" role="alert" class="absolute inset-x-6 bottom-6 mx-auto max-w-sm rounded-2xl bg-background/90 p-4 text-center text-sm">
            Ce navigateur n'affiche pas les cartes. Ouvrez la page dans un navigateur récent : Chrome, Firefox, Safari ou Edge.
          </p>
        </div>

        <!-- La frise des époques, une fois le lieu choisi -->
        <AnimatePresence>
          <Motion
            v-if="!enAttente"
            key="frise"
            class="pt-2"
            :initial="sansAnimation ? false : { opacity: 0, y: 24 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }"
          >
            <div class="mb-1 flex items-baseline justify-between gap-4 px-1">
              <p class="text-sm" aria-live="polite">
                <span class="font-semibold">{{ choisie.titre }}</span>
                <span class="text-muted-foreground">, {{ choisie.annee ? choisie.periode : 'la vue la plus récente' }}</span>
              </p>
              <p v-if="large" class="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                <Kbd>←</Kbd><Kbd>→</Kbd> pour changer d'époque
              </p>
            </div>
            <Frise :model-value="epoqueId" :epoques="EPOQUES" :vides="vides" :sans-animation="sansAnimation" @update:model-value="choisirEpoque" />
            <p v-if="sansImageIci" role="status" class="mt-1 flex items-center gap-2 px-1 text-[0.8125rem] text-muted-foreground">
              <Icone :icone="AlertCircleIcon" class="size-4 shrink-0" />
              L'IGN n'a pas d'image de cette époque à cet endroit. Choisissez une autre époque sur la frise.
            </p>
          </Motion>
        </AnimatePresence>
      </section>

      <!-- Le pupitre : tous les réglages, dans l'ordre du geste -->
      <Motion
        as="aside"
        v-bind="entree(1)"
        class="verre flex min-h-0 flex-col rounded-[28px] lg:col-start-2 lg:row-span-2 lg:row-start-1"
        :class="enAttente && 'order-first lg:order-none'"
        aria-label="Réglages de la carte postale"
      >
        <!-- En attente, le titre et la recherche se tiennent au milieu du pupitre ;
             les deux cales se replient quand les réglages arrivent -->
        <div class="defilement flex flex-1 flex-col overflow-y-auto p-6 lg:p-7">
          <Motion class="max-lg:hidden" :initial="false" :animate="{ flexGrow: enAttente ? 1 : 0 }" :transition="sansAnimation ? { duration: 0 } : RESSORT_PUPITRE" />
          <div class="shrink-0 space-y-7">
            <AnimatePresence :initial="false">
              <Motion
                v-if="enAttente"
                key="intro"
                :exit="sansAnimation ? undefined : { opacity: 0, height: 0, marginBottom: 0 }"
                :transition="{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }"
                class="overflow-hidden"
              >
                <h1 class="text-[1.75rem] leading-[1.15] font-semibold tracking-tight">
                  Une carte postale de votre commune
                </h1>
                <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  Cherchez une adresse ou une commune : la carte plonge dessus. Remontez ensuite le temps, écrivez l'inscription, et imprimez.
                </p>
              </Motion>
            </AnimatePresence>

            <RechercheLieu :sans-animation="sansAnimation" @choisir="choisirLieu" />

            <template v-if="!enAttente">
              <Motion v-bind="entree(2)" :class="SECTION">
                <label for="inscription" :class="TITRE_SECTION">Inscription</label>
                <Input
                  id="inscription"
                  v-model="texteInscription"
                  maxlength="52"
                  placeholder="Le nom de la commune"
                  class="h-11 rounded-full bg-foreground/[0.07] px-4 text-base md:text-[0.9375rem]"
                />
                <div class="flex flex-wrap gap-1.5" role="group" aria-label="Inscriptions proposées">
                  <button
                    v-for="p in propositions"
                    :key="p.id"
                    type="button"
                    :aria-pressed="modele === p.id"
                    class="max-w-full truncate rounded-full border px-3 py-1.5 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                    :class="modele === p.id ? 'border-foreground bg-foreground text-background' : 'border-foreground/12 text-foreground/80 hover:bg-foreground/10 hover:text-foreground'"
                    @click="modele = p.id"
                  >
                    {{ p.texte }}
                  </button>
                </div>
              </Motion>

              <Motion v-bind="entree(3)" :class="SECTION">
                <p id="titre-vue" :class="TITRE_SECTION">Point de vue</p>
                <ToggleGroup
                  type="single"
                  :model-value="vue"
                  aria-labelledby="titre-vue"
                  class="w-full rounded-full bg-foreground/[0.07] p-1"
                  @update:model-value="changerVue"
                >
                  <ToggleGroupItem
                    v-for="(libelle, cle) in { plat: 'À plat', incline: 'Incliné', rasant: 'Rasant' }"
                    :key="cle"
                    :value="cle"
                    class="relative h-9 flex-1 rounded-full bg-transparent! text-[0.8125rem] text-muted-foreground hover:bg-transparent! hover:text-foreground aria-pressed:text-background data-[state=on]:text-background"
                  >
                    <Motion
                      v-if="vue === cle"
                      layout-id="point-de-vue"
                      class="absolute inset-0 rounded-full bg-foreground"
                      :transition="sansAnimation ? { duration: 0 } : { type: 'spring', bounce: 0.2, duration: 0.5 }"
                    />
                    <span class="relative">{{ libelle }}</span>
                  </ToggleGroupItem>
                </ToggleGroup>
                <!-- Les mêmes gestes que la carte : sur un écran étroit, la page défile sous un doigt -->
                <p class="text-xs leading-relaxed text-muted-foreground">
                  {{ large ? 'Glissez sur la carte pour la cadrer, utilisez la molette pour zoomer.' : 'Avec deux doigts, glissez sur la carte pour la cadrer et pincez pour zoomer.' }}
                </p>
              </Motion>

              <Motion v-bind="entree(4)">
                <label class="flex cursor-pointer items-start justify-between gap-4">
                  <span>
                    <span :class="[TITRE_SECTION, 'block']">Bandeau Open Projets</span>
                    <span class="mt-1 block text-xs leading-relaxed text-muted-foreground">Le logo, l'accroche, le contact et le QR code sous la photo.</span>
                  </span>
                  <Switch v-model="bandeau" class="mt-0.5" />
                </label>
              </Motion>
            </template>
          </div>
          <Motion class="max-lg:hidden" :initial="false" :animate="{ flexGrow: enAttente ? 1 : 0 }" :transition="sansAnimation ? { duration: 0 } : RESSORT_PUPITRE" />
        </div>

        <!-- La sortie, toujours en vue au pied du pupitre -->
        <AnimatePresence>
          <Motion
            v-if="!enAttente"
            key="sortie"
            class="space-y-2 border-t border-foreground/10 p-6 lg:p-7"
            :initial="sansAnimation ? false : { opacity: 0, y: 16 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.5 }"
          >
            <Button size="lg" class="h-12 w-full text-[0.9375rem]" :disabled="!!occupe || !webgl" @click="lancerImpression">
              <Icone :icone="occupe === 'impression' ? Loading03Icon : PrinterIcon" :class="{ 'animate-spin': occupe === 'impression' }" />
              {{ occupe === 'impression' ? 'Préparation de la carte...' : 'Imprimer la carte' }}
            </Button>
            <Button variant="outline" size="lg" class="h-11 w-full text-[0.9375rem]" :disabled="!!occupe || !webgl" @click="lancerTelechargement">
              <Icone :icone="occupe === 'image' ? Loading03Icon : Download04Icon" :class="{ 'animate-spin': occupe === 'image' }" />
              {{ occupe === 'image' ? 'Préparation de l\'image...' : 'Télécharger l\'image' }}
            </Button>
            <p v-if="erreur" role="alert" class="flex gap-2 pt-1 text-[0.8125rem] leading-snug text-destructive">
              <Icone :icone="AlertCircleIcon" class="mt-px size-4 shrink-0" />
              {{ erreur }}
            </p>
            <p class="pt-1 text-xs leading-relaxed text-muted-foreground">
              Format 100 x 148 mm, en portrait. À l'impression, choisissez ce papier, l'échelle 100 % et, si l'imprimante le propose, le mode sans bordure.
            </p>
          </Motion>
        </AnimatePresence>
      </Motion>
    </div>
  </div>

  <!-- Ce qui s'imprime : la seule image composée, au format du papier -->
  <Teleport to="body">
    <div ref="sortie" class="hidden print:block print:h-[148mm] print:w-[100mm] print:overflow-hidden [&_img]:block [&_img]:size-full" />
  </Teleport>
</template>
