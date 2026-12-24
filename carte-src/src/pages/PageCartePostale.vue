<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { useElementSize, useWindowSize } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  AlertCircleIcon, Download04Icon, Loading03Icon, PrinterIcon,
} from '@hugeicons/core-free-icons'
import Annee from '@/components/carte-postale/Annee.vue'
import Bascule from '@/components/carte-postale/Bascule.vue'
import CartePostale from '@/components/carte-postale/CartePostale.vue'
import Comparaison from '@/components/carte-postale/Comparaison.vue'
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
import { COMPARAISONS, PARTS } from '@/lib/carte-postale/comparaison.js'
import { composer, imprimer, nomDuFichier, tailleImage, telecharger } from '@/lib/carte-postale/composer.js'
import {
  EPOQUES, EPOQUE_DE_DEPART, accroche, anneeAffichee, epoque, etiquette, inscription, suggestions,
} from '@/lib/carte-postale/epoques.js'
import { Scene, webglDisponible } from '@/lib/carte-postale/scene.js'
import { mesurer } from '@/lib/mesure.js'

/* La carte postale : un outil de salon. On cherche la commune d'un visiteur,
 * la carte plonge dessus, on remonte le temps sur les fonds de l'IGN, on
 * cadre, on écrit l'inscription, on imprime sur place (100 x 148 mm), ou on
 * télécharge l'image. Aucune route serveur, aucune clé : les fonds viennent
 * de la Géoplateforme, la recherche de son géocodage.
 *
 * La carte peut aussi comparer deux époques : de part et d'autre d'un
 * curseur, ou dans un cercle. La frise change alors l'époque d'une partie,
 * celle que désigne la bascule au-dessus d'elle.
 *
 * Un studio sombre, quel que soit le thème du site : la carte postale y est
 * le seul objet éclairé. Derrière elle, son reflet, flouté, remplit
 * l'écran, et l'année de l'époque roule en très grand. */
const ANNEE = new Date().getFullYear()
const sansAnimation = useSansAnimation()
const entree = useEntree({ pas: 0.07, depart: 0.25 })
const RESSORT_PUPITRE = { type: 'spring', bounce: 0, duration: 0.9 }

const lieu = ref(null)
const epoqueId = ref('cassini')
// Les époques montrées sans photo ici : celles que l'IGN ne couvre pas, et celles dont son service a refusé les tuiles
const vides = ref([])
const pannes = ref([])
const modele = ref('periode')
const texteLibre = ref('')
const vue = ref('plat')
const bandeau = ref(true)
const occupe = ref('')
const erreur = ref('')
const webgl = webglDisponible()
// Dans l'écran du salon (/video, ?salon=1), la marque ne mène pas au site
const salon = new URLSearchParams(window.location.search).has('salon')

/* La comparaison : sa forme (`null` tant que la carte n'a qu'une époque), la
 * seconde époque, la partie que la frise change, et la part de chaque forme,
 * gardée quand on passe de l'une à l'autre. La seconde époque n'apparaît
 * qu'une fois ses premières tuiles arrivées (`secondePrete`). */
const comparaison = ref(null)
const epoqueCompareeId = ref(null)
const cote = ref('seconde')
const parts = ref({ curseur: { ...PARTS.curseur }, cercle: { ...PARTS.cercle } })
const secondePrete = ref(false)

const choisie = computed(() => epoque(epoqueId.value))
const comparee = computed(() => (comparaison.value ? epoque(epoqueCompareeId.value) : null))
const commune = computed(() => lieu.value?.commune.nom || '')
const enAttente = computed(() => !lieu.value)
const texteAccroche = computed(() => accroche(lieu.value ? choisie.value : null, ANNEE, comparee.value))
const propositions = computed(() => suggestions(commune.value, choisie.value, ANNEE, comparee.value).slice(0, 4))
// L'inscription suit le lieu et les époques tant qu'elle vient d'un modèle ; une saisie la fige
const texteInscription = computed({
  get: () => (modele.value ? inscription(commune.value, choisie.value, modele.value, ANNEE, comparee.value) : texteLibre.value),
  set: (v) => {
    modele.value = null
    texteLibre.value = v
  },
})
const etiquettes = computed(() => [etiquette(choisie.value), etiquette(comparee.value)])

// L'époque que la frise change (celle de la partie choisie) et celle de l'autre partie
const epoqueDuCote = computed(() => (comparaison.value && cote.value === 'seconde' ? epoqueCompareeId.value : epoqueId.value))
const epoqueDeLAutre = computed(() => comparaison.value && (cote.value === 'seconde' ? epoqueId.value : epoqueCompareeId.value))

/* Une époque montrée que l'IGN ne couvre pas ici : la page le dit sous la
 * frise ; en comparaison, elle nomme la partie touchée. Une panne de son
 * service n'est pas une époque absente : elle se dit autrement, une fois. */
const messageVide = computed(() => {
  if (enAttente.value) return ''
  const montrees = comparaison.value ? [epoqueId.value, epoqueCompareeId.value] : [epoqueId.value]
  if (montrees.some((id) => pannes.value.includes(id))) return PANNE_IGN
  if (!comparaison.value) {
    return vides.value.includes(epoqueId.value) ? "L'IGN n'a pas d'image de cette époque à cet endroit. Choisissez une autre époque sur la frise." : ''
  }
  const touchees = COMPARAISONS[comparaison.value].parties.filter((_, i) => vides.value.includes([epoqueId.value, epoqueCompareeId.value][i]))
  if (touchees.length === 2) return "L'IGN n'a d'image ici pour aucune des deux époques. Choisissez-en d'autres sur la frise."
  return touchees.length ? `${touchees[0]}, l'IGN n'a pas d'image de cette époque à cet endroit. Choisissez une autre époque sur la frise.` : ''
})

const PANNE_IGN = "Le service de l'IGN ne répond pas pour le moment : la photo de cette époque n'a pas pu se charger. Choisissez une autre époque sur la frise, puis revenez à celle-ci dans un instant."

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
const reflet = ref()
let scene = null

onMounted(() => {
  if (!webgl) return
  scene = new Scene(carte.value.carte, reflet.value, { calme: sansAnimation.value })
  scene.accueillir('cassini')
  scene.gestesDansLaPage(!large.value)
})
onBeforeUnmount(() => scene?.detruire())
watch(large, (oui) => scene?.gestesDansLaPage(!oui))

// Le lieu, l'époque, le point de vue

const verifications = { premiere: 0, seconde: 0 }
/** Dit, une fois la carte posée, si l'époque montre quelque chose à cet endroit ;
 * `seconde` regarde la seconde époque d'une comparaison, sur sa propre carte. */
async function verifierCouverture(seconde = false) {
  if (!scene || enAttente.value) return
  const cle = seconde ? 'seconde' : 'premiere'
  const moi = ++verifications[cle]
  const id = seconde ? epoqueCompareeId.value : epoqueId.value
  const visible = await scene.montreQuelqueChose(seconde)
  if (moi !== verifications[cle]) return
  const panne = !visible && scene.refusee(seconde)
  vides.value = visible || panne ? vides.value.filter((v) => v !== id) : [...new Set([...vides.value, id])]
  pannes.value = panne ? [...new Set([...pannes.value, id])] : pannes.value.filter((v) => v !== id)
}

/* Sur un écran étroit, le pupitre est sous la carte : un réglage qui se voit
 * sur la carte (le lieu, la comparaison) y ramène, pour la voir changer. Le
 * défilement part une fois la page recomposée : le navigateur, qui recale la
 * page quand un bloc apparaît au-dessus (la bascule des deux parties),
 * interromprait un défilement déjà lancé. */
const sectionScene = ref()
async function voirLaCarte() {
  if (large.value) return
  await nextTick()
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
  sectionScene.value?.scrollIntoView({ behavior: sansAnimation.value ? 'auto' : 'smooth', block: 'start' })
}

function choisirLieu(l) {
  const premiere = !lieu.value
  lieu.value = l
  vides.value = []
  pannes.value = []
  erreur.value = ''
  mesurer('postcard_place_chosen', { commune: l.commune.nom, insee: l.commune.code, type: l.type })
  if (!scene) return
  if (premiere) epoqueId.value = EPOQUE_DE_DEPART
  scene.aller({ lng: l.lng, lat: l.lat, zoom: zoomDuLieu(l), epoque: choisie.value, vue: premiere ? vue.value : null })
  verifierCouverture()
  if (comparaison.value) verifierCouverture(true)
  voirLaCarte()
}

watch(epoqueId, (id) => {
  if (!scene) return
  scene.poser(epoque(id))
  verifierCouverture()
})

/* L'époque choisie sur la frise va à la partie qu'elle change. Choisir celle
 * de l'autre partie échange les deux : une comparaison montre deux époques. */
function choisirEpoque(id) {
  if (id === epoqueDuCote.value) return
  if (comparaison.value && cote.value === 'seconde') {
    if (id === epoqueId.value) epoqueId.value = epoqueCompareeId.value
    epoqueCompareeId.value = id
  } else {
    if (comparaison.value && id === epoqueCompareeId.value) epoqueCompareeId.value = epoqueId.value
    epoqueId.value = id
  }
  mesurer('postcard_era_chosen', { epoque: id, ...(comparaison.value && { partie: cote.value }) })
}

// Les flèches du clavier changent d'époque, sauf dans un champ, un groupe de boutons ou une poignée qui s'en sert
function surTouche(e) {
  if (enAttente.value || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
  if (e.target.closest?.('input, textarea, [role="radiogroup"], [data-slot="toggle-group"], [role="listbox"], [data-poignee]')) return
  const i = EPOQUES.findIndex((x) => x.id === epoqueDuCote.value)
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

// La comparaison

const FORMES = { aucune: 'Non', curseur: COMPARAISONS.curseur.libelle, cercle: COMPARAISONS.cercle.libelle }
// L'époque qu'on compare d'abord : la plus éloignée, aujourd'hui pour une époque ancienne, 1957 pour une récente
const opposee = (e) => (e?.annee && e.annee < 2000 ? 'aujourdhui' : EPOQUE_DE_DEPART)

function choisirComparaison(v) {
  const forme = v === 'aucune' ? null : v
  if (!v || forme === comparaison.value) return
  if (forme && !comparaison.value) {
    if (!epoqueCompareeId.value || epoqueCompareeId.value === epoqueId.value) epoqueCompareeId.value = opposee(choisie.value)
    cote.value = 'seconde'
  }
  comparaison.value = forme
  // Un modèle d'inscription que l'autre façon n'a pas revient à la période
  if (modele.value && !propositions.value.some((p) => p.id === modele.value)) modele.value = 'periode'
  mesurer('postcard_comparison_chosen', { comparaison: forme || 'aucune' })
  if (forme) voirLaCarte()
}

function echangerEpoques() {
  const premiere = epoqueId.value
  epoqueId.value = epoqueCompareeId.value
  epoqueCompareeId.value = premiere
}

/* La seconde époque se pose sur sa carte, puis sa part s'ouvre ; sans
 * comparaison, la part se referme, puis la carte rend sa couche (elle reste
 * créée pour la fois suivante : chaque carte créée est un chargement facturé). */
const vueComparaison = ref()
let poses = 0
watch([comparaison, epoqueCompareeId], async () => {
  if (!scene) return
  const moi = ++poses
  const e = comparee.value
  if (!e) {
    secondePrete.value = false
    await new Promise((ok) => setTimeout(ok, 600))
    if (moi === poses) await scene.comparer(vueComparaison.value.conteneur, null)
    return
  }
  await scene.comparer(vueComparaison.value.conteneur, e)
  if (moi !== poses) return
  secondePrete.value = true
  verifierCouverture(true)
})

/** Une molette sur une poignée zoome la carte ; la page ne défile pas en plus si la carte l'a prise. */
function surMolette(e) {
  if (scene && !scene.molette(e)) e.preventDefault()
}

// La sortie

const sortie = ref()
/** L'image au format du papier ; pendant le rendu, la carte reste immobile. */
async function fabriquer(geste) {
  if (occupe.value || !scene) return null
  occupe.value = geste
  erreur.value = ''
  carte.value.declencher()
  try {
    const forme = comparaison.value
    const { images: [image, seconde], manque } = await scene.capturer(tailleImage(bandeau.value))
    // Une carte postale sans sa photo n'en est pas une, ni une comparaison sans sa seconde époque : mieux vaut le dire
    if (manque || !image || (forme && !seconde)) {
      erreur.value = SANS_PHOTO[manque] || SANS_PHOTO.lecture
      return null
    }
    return await composer({
      image,
      comparaison: forme && { forme, part: parts.value[forme], image: seconde },
      inscription: texteInscription.value.trim(),
      accroche: texteAccroche.value,
      bandeau: bandeau.value,
    })
  } catch (e) {
    console.error('[carte-postale] préparation impossible :', e)
    erreur.value = "La carte postale n'a pas pu être préparée. Rechargez la page, puis réessayez."
    return null
  } finally {
    occupe.value = ''
  }
}

const SANS_PHOTO = {
  attente: "La photo de l'IGN n'est pas encore arrivée : son service répond lentement. Attendez qu'elle s'affiche sur la carte, puis réessayez.",
  panne: "Le service de l'IGN ne répond pas pour le moment : la carte postale n'aurait pas sa photo. Réessayez dans un instant.",
  lecture: "L'image de la carte n'a pas pu être lue. Attendez que la carte soit chargée, puis réessayez.",
}

const mesureSortie = () => ({
  commune: commune.value,
  insee: lieu.value?.commune.code,
  epoque: epoqueId.value,
  bandeau: bandeau.value,
  ...(comparaison.value && { comparaison: comparaison.value, epoque_comparee: epoqueCompareeId.value }),
})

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
  telecharger(image, nomDuFichier(commune.value, choisie.value?.annee, ...(comparee.value ? [comparee.value.annee] : [])))
  mesurer('postcard_downloaded', mesureSortie())
}

const SECTION = 'space-y-3'
const TITRE_SECTION = 'text-sm font-medium'
// Le texte d'aide sous un réglage : sa dernière ligne ne garde jamais un mot seul
const AIDE = 'text-xs leading-relaxed text-pretty text-muted-foreground'
</script>

<template>
  <div class="relative min-h-dvh overflow-x-clip bg-background text-foreground lg:h-dvh lg:overflow-hidden print:hidden">
    <!-- Le paysage : le reflet de la carte postale, agrandi et flouté (scene.js) -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <canvas ref="reflet" class="absolute -inset-12 size-[calc(100%+6rem)] scale-105 brightness-[0.58] blur-[14px] saturate-[0.55]" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_38%_48%,transparent_25%,rgb(7_9_14/0.78)_88%)]" />
    </div>

    <div class="relative flex flex-col gap-4 p-4 sm:p-6 lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-0 lg:p-6">
      <Motion as="header" v-bind="entree(0)" class="order-first flex min-h-11 min-w-0 items-center gap-3 lg:col-start-1 lg:row-start-1">
        <Marque class="shrink-0 whitespace-nowrap" :lien="salon ? '' : '/'" />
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
              :annee="anneeAffichee(epoque(epoqueDuCote), ANNEE)"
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
          >
            <template #comparaison>
              <Comparaison
                ref="vueComparaison"
                v-model:parts="parts"
                :forme="comparaison"
                :ouverte="secondePrete"
                :etiquettes="etiquettes"
                :sans-animation="sansAnimation"
                @molette="surMolette"
              />
            </template>
          </CartePostale>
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
            <div class="mb-1 flex items-end justify-between gap-4 px-1">
              <!-- Deux époques comparées : la bascule dit quelle partie la frise change -->
              <Bascule
                v-if="comparaison"
                v-model="cote"
                :parties="COMPARAISONS[comparaison].parties"
                :epoques="[choisie, comparee]"
                :vides="vides"
                :sans-animation="sansAnimation"
                class="w-full max-w-[22rem]"
                @inverser="echangerEpoques"
              />
              <p v-else class="text-sm" aria-live="polite">
                <span class="font-semibold">{{ choisie.titre }}</span>
                <span class="text-muted-foreground">, {{ choisie.annee ? choisie.periode : 'la vue la plus récente' }}</span>
              </p>
              <p v-if="large" class="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                <Kbd>←</Kbd><Kbd>→</Kbd> pour changer d'époque
              </p>
            </div>
            <Frise
              :model-value="epoqueDuCote"
              :autre="epoqueDeLAutre"
              :epoques="EPOQUES"
              :vides="vides"
              :sans-animation="sansAnimation"
              @update:model-value="choisirEpoque"
            />
            <p v-if="messageVide" role="status" class="mt-1 flex items-center gap-2 px-1 text-[0.8125rem] text-muted-foreground">
              <Icone :icone="AlertCircleIcon" class="size-4 shrink-0" />
              {{ messageVide }}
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
                <p id="titre-comparaison" :class="TITRE_SECTION">Comparer deux époques</p>
                <ToggleGroup
                  type="single"
                  :model-value="comparaison || 'aucune'"
                  aria-labelledby="titre-comparaison"
                  class="w-full rounded-full bg-foreground/[0.07] p-1"
                  @update:model-value="choisirComparaison"
                >
                  <ToggleGroupItem
                    v-for="(libelle, cle) in FORMES"
                    :key="cle"
                    :value="cle"
                    class="relative h-9 flex-1 rounded-full bg-transparent! text-[0.8125rem] text-muted-foreground hover:bg-transparent! hover:text-foreground aria-pressed:text-background data-[state=on]:text-background"
                  >
                    <Motion
                      v-if="(comparaison || 'aucune') === cle"
                      layout-id="comparaison"
                      class="absolute inset-0 rounded-full bg-foreground"
                      :transition="sansAnimation ? { duration: 0 } : { type: 'spring', bounce: 0.2, duration: 0.5 }"
                    />
                    <span class="relative">{{ libelle }}</span>
                  </ToggleGroupItem>
                </ToggleGroup>
                <p :class="AIDE">
                  {{ comparaison
                    ? `${COMPARAISONS[comparaison].geste} Sur la frise, choisissez l'époque de chaque partie.`
                    : 'Partagez la carte entre deux époques par un curseur, ou montrez-en une autre dans un cercle.' }}
                </p>
              </Motion>

              <Motion v-bind="entree(3)" :class="SECTION">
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

              <Motion v-bind="entree(4)" :class="SECTION">
                <p id="titre-vue" :class="TITRE_SECTION">Point de vue</p>
                <ToggleGroup
                  type="single"
                  :model-value="vue"
                  aria-labelledby="titre-vue"
                  class="w-full rounded-full bg-foreground/[0.07] p-1"
                  @update:model-value="changerVue"
                >
                  <ToggleGroupItem
                    v-for="(libelle, cle) in { plat: 'À plat', rasant: 'Rasant' }"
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
                <p :class="AIDE">
                  {{ large ? 'Glissez sur la carte pour la cadrer, utilisez la molette pour zoomer.' : 'Avec deux doigts, glissez sur la carte pour la cadrer et pincez pour zoomer.' }}
                </p>
              </Motion>

              <Motion v-bind="entree(5)">
                <label class="flex cursor-pointer items-start justify-between gap-4">
                  <span>
                    <span :class="[TITRE_SECTION, 'block']">Bandeau Open Projets</span>
                    <span :class="[AIDE, 'mt-1 block']">Le logo, l'accroche, le contact et le QR code sous la photo.</span>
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
            <p :class="[AIDE, 'pt-1']">
              Format 100 x 148 mm, en portrait. À l'impression, choisissez ce papier, l'échelle 100 % et, si l'imprimante le propose, le mode sans bordure.
            </p>
          </Motion>
        </AnimatePresence>
      </Motion>
    </div>
  </div>

  <!-- Ce qui s'imprime : la seule image composée, au format du papier. Imprimée
       sans elle (Ctrl P, le menu du navigateur), la page dit comment l'obtenir -->
  <Teleport to="body">
    <div class="group hidden print:block">
      <div ref="sortie" class="h-[148mm] w-[100mm] overflow-hidden empty:hidden [&_img]:block [&_img]:size-full" />
      <p class="p-[12mm] font-sans text-[13pt] leading-snug text-black group-has-[img]:hidden">
        Cette page ne s'imprime pas telle quelle. Annulez cette impression, puis touchez « Imprimer la carte » sur la page : la carte postale s'y compose au format du papier, 100 x 148 mm.
      </p>
    </div>
  </Teleport>
</template>
