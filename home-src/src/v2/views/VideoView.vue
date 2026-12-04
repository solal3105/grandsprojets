<template>
  <!-- L'écran de salon. Un seul accueil : la vidéo en boucle, les cinq modules
       et ce qu'on fait sur le stand. Chaque lien ouvre la chose elle-même, jamais une page de
       présentation : l'outil d'un module (l'assistant pour le Diagnostic),
       l'écran des communes, le générateur d'arrêtés, la roue des lots,
       l'estimation des prix. L'écran ouvert prend tout l'écran,
       sous une barre unique dont le seul bouton de retour remonte d'un cran, et
       tout se referme quand plus personne n'y touche. On ne change jamais de
       page, et rien de ce que montrent les écrans ne peut en faire sortir : le
       plein écran tient du début à la fin, et le geste retour de l'appareil
       referme l'écran ouvert au lieu de quitter la page. Page hors du menu, du
       plan du site et des moteurs. -->
  <div class="page-video relative isolate min-h-dvh bg-ink text-white">
    <h1 class="sr-only">{{ videoAvantApres.nom }}</h1>

    <!-- L'accueil, comme les autres écrans du stand : la marque en haut à
         gauche, le plein écran en haut à droite. Sur un écran en largeur, le
         film à gauche et les cinq modules à droite ; sur un écran en hauteur,
         les modules passent sous le film. En bas, toujours à la même place, ce
         qu'on fait sur le stand. -->
    <div class="scene" :inert="ouverte ? '' : null">
      <header class="entete">
        <span class="inline-flex items-center gap-2.5">
          <img :src="SYMBOLE" alt="" width="34" height="32" class="h-8 w-auto">
          <span class="text-[1.0625rem] font-semibold tracking-tight">Open Projets</span>
        </span>
        <!-- Le seul plein écran du salon : il vise la page entière, et tient
             donc pour tous les écrans qu'on ouvre ensuite. -->
        <button
          type="button"
          class="bouton-rond"
          :aria-label="plein ? 'Quitter le plein écran' : 'Passer en plein écran'"
          @click="basculerPleinEcran"
        >
          <Minimize v-if="plein" class="w-5 h-5" />
          <Maximize v-else class="w-5 h-5" />
        </button>
      </header>

      <div class="lecteur">
        <div class="ecran relative bg-black overflow-hidden">
          <!-- Un clic sur l'image met en pause ou relance, comme dans tout
               lecteur. -->
          <video
            ref="video"
            class="w-full h-full object-contain"
            :src="videoAvantApres.fichier"
            :poster="videoAvantApres.affiche"
            autoplay loop muted playsinline preload="auto"
            :aria-label="videoAvantApres.description"
            @click="basculerLecture"
            @play="lecture = true"
            @pause="lecture = false"
            @loadedmetadata="lireDuree"
          />
          <button
            v-if="!lecture"
            type="button"
            class="reprise absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-20 h-20 rounded-full bg-black/60 ring-1 ring-white/25 hover:bg-black/75"
            aria-label="Reprendre la vidéo"
            @click="basculerLecture"
          >
            <Play class="w-9 h-9 translate-x-0.5" />
          </button>
        </div>

        <!-- Les commandes restent sous l'image, pour ne pas cacher la fin des
             sous-titres. Le son d'abord : sur un stand, c'est le geste qu'on
             cherche. -->
        <div class="commandes">
          <button
            type="button"
            class="bouton-rond"
            :aria-label="lecture ? 'Mettre la vidéo en pause' : 'Reprendre la vidéo'"
            @click="basculerLecture"
          >
            <Pause v-if="lecture" class="w-4 h-4" />
            <Play v-else class="w-4 h-4" />
          </button>
          <input
            class="curseur min-w-0 flex-1"
            type="range"
            min="0"
            :max="duree"
            step="0.1"
            :value="temps"
            :style="{ '--avance': duree ? temps / duree : 0 }"
            aria-label="Position dans la vidéo"
            :aria-valuetext="`${horloge(temps)} sur ${horloge(duree)}`"
            @input="chercher"
          >
          <span class="text-sm tabular-nums text-white/70 whitespace-nowrap">
            {{ horloge(temps) }} / {{ horloge(duree) }}
          </span>
          <button
            type="button"
            class="bouton"
            :aria-pressed="!muet"
            @click="basculerSon"
          >
            <VolumeX v-if="muet" class="w-4 h-4" />
            <Volume2 v-else class="w-4 h-4" />
            {{ muet ? 'Activer le son' : 'Couper le son' }}
          </button>
        </div>
      </div>

      <!-- Les liens gardent une adresse : un appui ordinaire ouvre l'écran ici,
           un clic avec Cmd, Ctrl ou la molette l'ouvre dans un nouvel onglet. -->
      <SalonModules class="modules" :vues="vuesModules" :en-pause="!!ouverte" @ouvrir="ouvrir" />

      <nav class="stand" aria-label="Sur le stand">
        <a
          v-for="v in vuesStand"
          :key="v.key"
          :href="v.lien"
          class="stand__lien"
          :class="{ 'stand__lien--principal': v.key === 'commune' }"
          @click="ouvrir($event, v)"
        >
          <!-- L'icône de la roue est la roue elle-même, aux couleurs de ses lots -->
          <svg v-if="v.key === 'roue'" class="w-6 h-6 shrink-0" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">
            <path v-for="q in quartiersRoue" :key="q.d" :d="q.d" :fill="q.teinte" />
            <circle r="0.3" fill="#fff" />
            <circle r="0.12" fill="#111" />
          </svg>
          <component :is="v.icone" v-else class="w-5 h-5 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ v.court }}</span>
        </a>
      </nav>
    </div>

    <!-- L'écran ouvert, sur tout l'écran. Une seule barre : le bouton de retour,
         qui dit où il ramène et ne remonte que d'un cran, le titre, la consigne,
         et l'action de l'écran quand il en a une (emporter la carte d'une
         commune). -->
    <div
      v-if="ouverte"
      class="vue fixed inset-0 z-50 flex flex-col bg-ink"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-vue"
    >
      <div class="barre flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 border-b border-white/10">
        <button ref="boutonRetour" type="button" class="bouton" @click="reculer">
          <ArrowLeft class="w-4 h-4" />
          {{ libelleRetour }}
        </button>
        <div class="flex-1 min-w-0">
          <h2 id="titre-vue" class="truncate font-heading font-semibold text-[15px] sm:text-base">{{ titreVue }}</h2>
          <p v-if="consigneVue" class="mt-0.5 text-[13px] leading-snug text-white/70 line-clamp-2">{{ consigneVue }}</p>
        </div>
        <button v-if="actionVue" type="button" class="bouton bouton--plein" @click="agir">
          {{ actionVue }}
        </button>
      </div>

      <div class="vue__corps" :class="ouverte.fond === 'sombre' ? 'bg-ink' : 'bg-white'">
        <!-- Le cadre reste caché jusqu'à son chargement : une page du site y
             montrerait un instant son en-tête, retiré dès qu'elle démarre.
             Rien de ce qu'il montre ne peut faire sortir du salon : il n'a pas
             de plein écran à lui (qui défairait celui de la page), et son bac à
             sable lui refuse les nouveaux onglets et la navigation de la page
             entière, y compris pour un site dont nous ne voyons pas les liens.
             Il garde tout le reste : scripts, stockage, formulaires,
             téléchargements, impression. -->
        <iframe
          v-if="ouverte.url"
          ref="cadre"
          :key="ouverte.key"
          class="absolute inset-0 w-full h-full border-0"
          :class="{ invisible: !chargee }"
          :src="ouverte.url"
          :title="titreVue"
          allow="geolocation; screen-wake-lock"
          sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals"
          @load="cadreCharge"
        />
        <!-- Les films des modules : le choix, puis le film choisi. -->
        <SalonFilms v-else-if="ouverte.liens === 'films'" ref="ecranFilms" @etat="suivreFilms" @geste="toucher" />

        <p
          v-if="ouverte.url && !chargee"
          class="absolute inset-0 grid place-items-center text-sm pointer-events-none"
          :class="ouverte.fond === 'sombre' ? 'text-white/70' : 'text-ink-soft'"
        >
          <span class="inline-flex items-center gap-2">
            <Loader class="w-4 h-4 animate-spin" />
            Chargement en cours
          </span>
        </p>

        <p
          v-if="lienBloque"
          class="lien-bloque absolute left-1/2 bottom-6 -translate-x-1/2 w-max max-w-[90%] rounded-2xl bg-ink/90 px-5 py-3 text-center text-sm leading-relaxed text-white"
          role="status"
        >
          {{ lienBloque }}
        </p>

        <!-- Le rappel avant le retour à la vidéo. Il couvre l'écran ouvert : un
             appui n'importe où le retient, même sur un site dont nous ne voyons
             pas les gestes. -->
        <div
          v-if="rappel"
          class="absolute inset-0 z-10 grid place-items-center bg-black/45 p-4"
          @pointerdown="toucher"
        >
          <div class="max-w-sm rounded-2xl bg-white px-6 py-5 text-center text-ink" role="alert">
            <p class="font-heading font-semibold text-lg leading-snug">
              Nous revenons à la vidéo dans {{ rappel }} {{ rappel > 1 ? 'secondes' : 'seconde' }}.
            </p>
            <button type="button" class="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white" @click="toucher">
              Rester sur cet écran
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Calculator, Clapperboard, Loader, MapPinned, Maximize, Minimize, Pause, Play, Stamp, Volume2, VolumeX } from 'lucide-vue-next'
import { modules, ARRETE_URL, ARRETE_STAND_URL, DIAGNOSTIC_ASSISTANT_URL } from '../data/modules.js'
import { lotsRoue } from '../data/roue.js'
import { videoAvantApres } from '../data/videoAvantApres.js'
import { KIOSK_URL, SALON_COMMUNES_PATH, SITE_URL, spaceUrl } from '@/data/siteUrls.js'
import SalonFilms from '../components/SalonFilms.vue'
import SalonModules from '../components/SalonModules.vue'

// Le symbole d'Open Projets, le même que sur l'écran des communes
const SYMBOLE = `${import.meta.env.BASE_URL}img/logo-min-new.svg`

/* ---- Les écrans ----
 *
 * `court` est le nom sous l'icône, `titre` celui de la barre, `url` ce que
 * montre le cadre, `lien` l'adresse du lien pour qui l'ouvre dans un nouvel
 * onglet. `liens` dit ce que le cadre laisse suivre : `outil` garde la
 * navigation de l'outil dans son cadre, `page` n'accepte que la page
 * elle-même, `communes` laisse l'écran des communes tenir les siens, `films`
 * montre les films des modules, sans cadre. `fond` est
 * la couleur sous le cadre pendant qu'il se charge. */

// Le Diagnostic n'a pas d'espace de démonstration public : sur le salon, son
// bouton ouvre l'assistant de diagnostic terrain.
const demosSalon = {
  participer: {
    url: spaceUrl('metropole-lyon', 'participer'),
    consigne: "Les signalements publiés sur l'espace de démonstration de la Métropole de Lyon. Ouvrez-en un, ou signalez un problème.",
  },
  diagnostic: {
    url: DIAGNOSTIC_ASSISTANT_URL,
    consigne: "Cherchez votre commune, puis posez une question ou tracez une zone : l'assistant vous répond à partir des données publiques du territoire, avec ses sources.",
  },
}

// Les modules montrés sur la carte publique, capturés tels qu'ils sont
// aujourd'hui ; les autres gardent la capture de leur page.
const capturesSalon = {
  carte: 'img/salon/carte.webp',
  travaux: 'img/salon/travaux.webp',
  participer: 'img/salon/signalement.webp',
}

const vuesModules = modules.map((m) => ({ ...m, demo: demosSalon[m.key] || m.demo })).map((m) => ({
  key: m.key,
  court: m.short,
  titre: m.name,
  socle: m.tone.socle,
  icone: m.icon,
  capture: capturesSalon[m.key] || m.capture.src,
  url: m.demo?.url || null,
  lien: m.demo?.url || `/${m.key}`,
  consigne: m.demo?.consigne || null,
  liens: 'outil',
  fond: 'clair',
}))

// La clé du stand (/video?k=...) suit jusqu'à l'écran de génération : c'est
// elle qui lève le quota de constructions par adresse IP (demo/README.md).
const cleStand = (new URLSearchParams(window.location.search).get('k') || '').slice(0, 80)
const commune = {
  key: 'commune', court: 'Ma commune', titre: 'Voir la carte de votre commune', icone: MapPinned,
  url: cleStand ? `${SALON_COMMUNES_PATH}&k=${encodeURIComponent(cleStand)}` : SALON_COMMUNES_PATH,
  lien: KIOSK_URL, liens: 'communes', fond: 'sombre',
}
const films = {
  key: 'films', court: 'Films', titre: "Regarder le film d'un module", icone: Clapperboard,
  lien: '/video', liens: 'films', fond: 'sombre',
  consigne: 'Touchez un module pour lancer son film, avec le son.',
}
const vuesStand = [
  films,
  commune,
  {
    key: 'arretes', court: 'Arrêtés', titre: 'Générer un arrêté de circulation ou de voirie', icone: Stamp,
    url: ARRETE_STAND_URL, lien: ARRETE_URL, liens: 'outil', fond: 'clair',
    consigne: 'Touchez « Créer mon arrêté gratuitement » et choisissez ce que vous avez prévu : votre arrêté se rédige sous vos yeux, sans compte.',
  },
  { key: 'roue', court: 'Roue des lots', titre: 'Tourner la roue des lots', url: '/roue', lien: '/roue', liens: 'page', fond: 'sombre' },
  {
    key: 'tarification', court: 'Tarification', titre: "Estimer le prix d'Open Projets", icone: Calculator,
    url: '/tarification?salon=1', lien: '/tarification', liens: 'page', fond: 'clair',
  },
]

/* L'icône de la roue : huit quartiers aux couleurs des lots. */
const quartiersRoue = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4
  const b = ((i + 1) * Math.PI) / 4
  const point = (t) => `${Math.sin(t).toFixed(3)} ${(-Math.cos(t)).toFixed(3)}`
  return { d: `M0 0 L${point(a)} A1 1 0 0 1 ${point(b)} Z`, teinte: lotsRoue[i % lotsRoue.length].teinte }
})

const video = ref(null)
const cadre = ref(null)
const ecranFilms = ref(null)
const boutonRetour = ref(null)

/* ---- La lecture ---- */

const lecture = ref(true)
const muet = ref(true)
const temps = ref(0)
const duree = ref(videoAvantApres.duree)
// Une pause demandée par le visiteur n'est pas défaite au retour sur l'onglet.
let pauseVoulue = false

function basculerLecture() {
  const v = video.value
  if (v.paused) {
    pauseVoulue = false
    v.play().catch(() => {})
  } else {
    pauseVoulue = true
    v.pause()
  }
}
// Les navigateurs refusent la lecture automatique avec le son : la vidéo part
// muette, et le son s'active d'un geste.
function basculerSon() {
  const v = video.value
  v.muted = !v.muted
  muet.value = v.muted
  if (v.paused && !pauseVoulue) v.play().catch(() => {})
}
function lireDuree() {
  if (Number.isFinite(video.value?.duration)) duree.value = video.value.duration
}
function chercher(e) {
  const v = video.value
  v.currentTime = Number(e.target.value)
  temps.value = v.currentTime
}
function horloge(s) {
  const t = Math.max(0, Math.floor(s || 0))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

// Au retour sur l'onglet, la vidéo repart si le navigateur l'a mise en pause
// pendant qu'elle était cachée, jamais si on l'a arrêtée exprès.
function reprendre() {
  const v = video.value
  if (document.visibilityState !== 'visible') return
  garderAllume()
  if (v?.paused && !pauseVoulue && !ouverte.value) v.play().catch(() => {})
}

/* ---- Le plein écran ----
 *
 * Il vise la page entière : comme on n'en change jamais, il tient pour tous
 * les écrans qu'on ouvre. Une fois demandé par son bouton, seul ce bouton le
 * quitte. Une sortie imposée par l'appareil (le geste retour d'Android, Échap
 * tenu sur un clavier) se répare au geste suivant, où qu'il ait lieu, et la
 * demande survit à un rechargement de l'onglet. L'iPhone ne sait mettre en
 * plein écran que la vidéo, avec son propre lecteur : c'est ce qu'il obtient. */

const CLE_PLEIN = 'op-salon-plein-ecran'
const pleinPossible = ref(false)
const plein = ref(false)
let pleinVoulu = false

function vouloirPlein(oui) {
  pleinVoulu = oui
  try {
    if (oui) sessionStorage.setItem(CLE_PLEIN, '1')
    else sessionStorage.removeItem(CLE_PLEIN)
  } catch { /* stockage indisponible : la demande vaut pour la page ouverte */ }
}
function entrerPleinEcran() {
  const el = document.documentElement
  if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
  else el.webkitRequestFullscreen?.()
}
function basculerPleinEcran() {
  if (plein.value) {
    vouloirPlein(false)
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {})
    else document.webkitExitFullscreen?.()
  } else if (!pleinPossible.value) {
    video.value?.webkitEnterFullscreen?.()
  } else {
    vouloirPlein(true)
    entrerPleinEcran()
    armerGarde()
  }
}
// Le navigateur n'accorde le plein écran que dans un geste du visiteur : c'est
// là qu'on le rétablit.
function retablirPleinEcran() {
  if (pleinVoulu && !plein.value && pleinPossible.value) entrerPleinEcran()
}
function suivrePleinEcran() {
  plein.value = !!(document.fullscreenElement || document.webkitFullscreenElement)
  // Sur un clavier, Échap remonte alors d'un cran au lieu de sortir du plein
  // écran ; le tenir appuyé en sort toujours (Chrome et Edge sur ordinateur).
  if (plein.value) navigator.keyboard?.lock?.(['Escape']).catch(() => {})
}

// L'écran reste allumé : sur un stand, une tablette en veille ne montre rien.
let verrou = null
async function garderAllume() {
  try {
    if (navigator.wakeLock && (!verrou || verrou.released)) verrou = await navigator.wakeLock.request('screen')
  } catch { /* refusé : la tablette gère elle-même sa mise en veille */ }
}

/* ---- L'écran ouvert ---- */

const ouverte = ref(null)
const chargee = ref(false)
// Où en est l'écran des communes, d'après son dernier message : sa profondeur,
// son titre, le libellé de son retour, son action, et s'il faut l'attendre.
const etape = ref({ niveau: 0 })
let declencheur = null
let reprendreApres = false

const titreVue = computed(() => etape.value.titre || ouverte.value?.titre || '')
const libelleRetour = computed(() => etape.value.retour || 'Revenir à la vidéo')
const actionVue = computed(() => etape.value.action || null)
const consigneVue = computed(() => (etape.value.niveau ? null : ouverte.value?.consigne || null))

function ouvrir(e, vue) {
  // Cmd, Ctrl, Maj ou la molette : le navigateur ouvre l'onglet lui-même.
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  declencheur = e.currentTarget
  afficher(vue)
}

// Ouvre un écran, depuis l'accueil ou à la place d'un autre (la roue mène à
// l'écran des communes).
function afficher(vue) {
  const v = video.value
  if (!ouverte.value) {
    reprendreApres = !v.paused
    v.pause()
  }
  etape.value = { niveau: 0 }
  chargee.value = false
  cadreDistant = false
  lienBloque.value = ''
  ouverte.value = vue
  marquerEcran(vue)
  toucher()
  document.documentElement.classList.add('overflow-hidden')
  nextTick(() => boutonRetour.value?.focus())
}

function fermer(motif) {
  ouverte.value = null
  etape.value = { niveau: 0 }
  rappel.value = 0
  lienBloque.value = ''
  demarquerEcran()
  document.documentElement.classList.remove('overflow-hidden')
  // Après la veille, la vidéo repart toujours : c'est elle qui attire le
  // visiteur suivant.
  if (motif === 'veille') pauseVoulue = false
  if (reprendreApres || motif === 'veille') video.value?.play().catch(() => {})
  nextTick(() => declencheur?.focus())
}

function envoyer(type) {
  try {
    cadre.value?.contentWindow?.postMessage({ type }, window.location.origin)
  } catch { /* cadre déjà refermé */ }
}

// Le bouton de retour remonte d'un cran : dans l'écran des communes, il ferme
// ce qui y est ouvert ; partout ailleurs, il ramène à la vidéo. Il agit
// toujours lui-même, sans passer par l'historique : Chrome peut refuser un
// retour demandé par la page, et le bouton ne doit jamais rester sans effet.
function reculer() {
  toucher()
  if (ouverte.value?.liens === 'communes' && etape.value.niveau > 0) envoyer('salon:retour')
  else if (ouverte.value?.liens === 'films' && ecranFilms.value?.revenir()) return
  else fermer('bouton')
}
// Les films disent où ils en sont : le choix, ou le film d'un module.
function suivreFilms(e) {
  etape.value = { niveau: e.niveau, titre: e.titre || null, retour: e.retour || null }
  toucher()
}
function agir() {
  toucher()
  envoyer('salon:action')
}
function toucheClavier(e) {
  if (e.key === 'Escape' && ouverte.value) reculer()
}

/* ---- L'historique ----
 *
 * Chaque écran ouvert prend une entrée d'historique (?ecran=...) : le geste
 * retour de la tablette, le bouton ou le glissement retour du navigateur
 * referment l'écran ouvert au lieu de quitter la page. Les crans de l'écran
 * des communes, eux, n'ont pas d'entrée : ils se remontent par le bouton de la
 * barre. L'accueil garde toujours derrière lui au moins une entrée à son
 * adresse, posée dans un geste du visiteur (le navigateur saute les autres) :
 * un retour de trop y reste. Refermer un écran par son bouton ou par la veille
 * rend l'adresse de l'accueil sans retirer l'entrée, qui devient une garde de
 * plus. */

const route = useRoute()
const router = useRouter()

function estAccueil(adresse) {
  if (typeof adresse !== 'string') return false
  const lieu = router.resolve(adresse)
  return lieu.path === route.path && !lieu.query.ecran
}
function armerGarde() {
  if (estAccueil(window.history.state?.back)) return Promise.resolve()
  return router.push({ query: route.query, force: true })
}
async function marquerEcran(vue) {
  if (route.query.ecran) {
    router.replace({ query: { ...route.query, ecran: vue.key } })
    return
  }
  await armerGarde()
  // L'écran a pu se refermer pendant la pose de la garde
  if (ouverte.value?.key === vue.key) router.push({ query: { ...route.query, ecran: vue.key } })
}
function demarquerEcran() {
  if (!route.query.ecran) return
  const query = { ...route.query }
  delete query.ecran
  router.replace({ query })
}
// L'historique a bougé. En arrière d'un écran ouvert : il se referme. Sur une
// entrée d'un écran déjà refermé : l'adresse revient à l'accueil.
watch(() => route.query.ecran, (ecran) => {
  const vue = ouverte.value
  if (!vue) {
    if (ecran) demarquerEcran()
  } else if (ecran !== vue.key) {
    fermer('retour')
  }
})

/* L'écran des communes dit où il en est. Seuls ses messages, de même origine,
 * sont écoutés, et ses textes passent par l'interpolation de Vue. */
const texte = (t) => (typeof t === 'string' && t ? t.slice(0, 120) : null)
function recevoir(e) {
  if (!ouverte.value || e.origin !== window.location.origin || !cadre.value || e.source !== cadre.value.contentWindow) return
  const d = e.data
  if (d?.type === 'salon:etat') {
    etape.value = {
      niveau: Number(d.niveau) || 0,
      titre: texte(d.titre),
      retour: texte(d.retour),
      action: texte(d.action),
      attente: d.attente === true,
    }
    toucher()
  } else if (d?.type === 'salon:geste') {
    toucher()
  }
}

/* ---- Les liens des écrans ouverts ----
 *
 * Un cadre de même origine laisse voir ses liens : celui qui mène à l'écran
 * des communes l'ouvre ici, ceux qui mènent à un autre site restent fermés,
 * et une page du site (la roue, les prix) ne mène nulle part ailleurs. Le
 * visiteur sait pourquoi. Un cadre d'un autre site ne montre rien : il garde
 * ses liens. */

const EXPLICATIONS = {
  ailleurs: "Ce lien mène à un autre site, qui ne s'ouvre pas sur l'écran du stand.",
  page: "Cette page ne s'ouvre pas sur l'écran du stand. Revenez à la vidéo pour ouvrir un autre écran.",
}
const lienBloque = ref('')
let minuteurLien = null
function expliquer(motif) {
  lienBloque.value = EXPLICATIONS[motif]
  clearTimeout(minuteurLien)
  minuteurLien = setTimeout(() => { lienBloque.value = '' }, 6000)
}

function versLesCommunes(u) {
  const origines = [window.location.origin, new URL(SITE_URL).origin]
  return origines.includes(u.origin) && (u.pathname === '/kiosk' || u.pathname.startsWith('/cartes'))
}

// Ce que devient une adresse demandée depuis le cadre : true si elle peut s'y
// ouvrir, sinon elle a déjà été traitée (écran des communes ou explication).
function autoriser(u, doc, vue) {
  if (versLesCommunes(u)) {
    afficher(commune)
    return false
  }
  if (u.origin !== window.location.origin) {
    expliquer('ailleurs')
    return false
  }
  if (vue.liens === 'page' && u.pathname !== doc.location.pathname) {
    expliquer('page')
    return false
  }
  return true
}

function surveillerLiens(doc, fenetre, vue) {
  doc.addEventListener('click', (e) => {
    // Pas de instanceof : les éléments du cadre viennent d'un autre monde JavaScript
    const a = typeof e.target?.closest === 'function' ? e.target.closest('a[href]') : null
    if (!a) return
    let cible
    try {
      cible = new URL(a.getAttribute('href') || '', doc.baseURI)
    } catch {
      return
    }
    if (!autoriser(cible, doc, vue)) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // Un nouvel onglet, ou la page entière que viserait le lien, s'ouvre dans le cadre
    if (a.target && a.target !== '_self') a.target = '_self'
  }, true)
  try {
    fenetre.open = (url) => {
      try {
        const u = new URL(String(url || ''), doc.baseURI)
        if (autoriser(u, doc, vue)) fenetre.location.href = u.href
      } catch { /* adresse illisible : ignorée */ }
      return null
    }
  } catch { /* fenêtre inaccessible */ }
}

/* ---- La veille ----
 *
 * Quand plus personne ne touche l'écran ouvert, un rappel prévient, puis tout
 * se referme et la vidéo repart. Les gestes comptent partout où nous les
 * voyons : sur cette page, dans un cadre de même origine, et dans l'écran des
 * communes, qui les signale lui-même, cartes ouvertes comprises. */

const VEILLE = {
  // Une minute sans geste, puis dix secondes de rappel
  calme: 60,
  prevenir: 10,
  // Un cadre d'un autre site (Chantiers, le générateur d'arrêtés) ne nous
  // montre pas ses gestes : le rappel y vient plus tard, et un appui le retient
  distant: 180,
  // La construction d'une carte se regarde plusieurs minutes sans toucher à
  // rien : le même filet que l'écran du stand, au cas où elle ne finirait pas
  attente: 20 * 60,
}
const GESTES = ['pointerdown', 'keydown', 'wheel', 'touchstart']
const rappel = ref(0)
let dernierGeste = Date.now()
let cadreDistant = false
let minuteurVeille = null

function toucher() {
  dernierGeste = Date.now()
  rappel.value = 0
}
function tic() {
  // Un geste fait dans un cadre d'un autre site ne nous parvient pas, mais il
  // active aussi cette page : c'est à ce signe qu'on y rétablit le plein écran
  if (navigator.userActivation?.isActive) retablirPleinEcran()
  if (!ouverte.value) return
  const delai = etape.value.attente ? VEILLE.attente : cadreDistant ? VEILLE.distant : VEILLE.calme
  const reste = delai - (Date.now() - dernierGeste) / 1000
  if (reste <= 0) fermer('veille')
  else rappel.value = reste <= VEILLE.prevenir ? Math.ceil(reste) : 0
}
// Le premier appui dans un cadre d'un autre site lui donne le focus : c'est
// le seul geste que nous en voyons.
function focusCadre() {
  if (ouverte.value && document.activeElement?.tagName === 'IFRAME') toucher()
}

function cadreCharge() {
  chargee.value = true
  const vue = ouverte.value
  const el = cadre.value
  if (!vue || !el) return
  let doc = null
  try {
    doc = el.contentDocument
  } catch {
    doc = null
  }
  cadreDistant = !doc
  if (!doc) return
  GESTES.forEach((ev) => doc.addEventListener(ev, toucher, { passive: true, capture: true }))
  doc.addEventListener('click', retablirPleinEcran, true)
  // L'écran des communes tient ses liens et sa touche Échap lui-même
  if (vue.liens === 'communes') return
  surveillerLiens(doc, el.contentWindow, vue)
  doc.addEventListener('keydown', toucheClavier)
}

/* ---- Le curseur de lecture ----
 *
 * Il avance à chaque image, pour qu'il glisse. */
let boucle = 0
function animer() {
  boucle = requestAnimationFrame(animer)
  const v = video.value
  if (v && !v.paused) temps.value = v.currentTime
}

onMounted(() => {
  pleinPossible.value = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled)
  try {
    pleinVoulu = sessionStorage.getItem(CLE_PLEIN) === '1'
  } catch { /* stockage indisponible */ }
  // Rechargée avec un écran dans son adresse, la page repart de l'accueil
  demarquerEcran()
  document.addEventListener('visibilitychange', reprendre)
  document.addEventListener('fullscreenchange', suivrePleinEcran)
  document.addEventListener('webkitfullscreenchange', suivrePleinEcran)
  document.addEventListener('keydown', toucheClavier)
  GESTES.forEach((ev) => window.addEventListener(ev, toucher, { passive: true, capture: true }))
  window.addEventListener('click', retablirPleinEcran, true)
  window.addEventListener('keydown', retablirPleinEcran, true)
  window.addEventListener('blur', focusCadre)
  window.addEventListener('message', recevoir)
  minuteurVeille = setInterval(tic, 1000)
  garderAllume()
  // Le fond de la fenêtre suit aussi, pour les rebonds de défilement.
  document.documentElement.classList.add('bg-ink')
  const v = video.value
  v.muted = true
  v.play().catch(() => {})
  lecture.value = !v.paused
  boucle = requestAnimationFrame(animer)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', reprendre)
  document.removeEventListener('fullscreenchange', suivrePleinEcran)
  document.removeEventListener('webkitfullscreenchange', suivrePleinEcran)
  document.removeEventListener('keydown', toucheClavier)
  GESTES.forEach((ev) => window.removeEventListener(ev, toucher, { capture: true }))
  window.removeEventListener('click', retablirPleinEcran, true)
  window.removeEventListener('keydown', retablirPleinEcran, true)
  window.removeEventListener('blur', focusCadre)
  window.removeEventListener('message', recevoir)
  clearInterval(minuteurVeille)
  clearTimeout(minuteurLien)
  verrou?.release?.().catch(() => {})
  document.documentElement.classList.remove('bg-ink', 'overflow-hidden')
  cancelAnimationFrame(boucle)
})
</script>

<style scoped>
.page-video {
  overflow-x: clip;
}

/* Sur un écran en hauteur (téléphone, tablette debout) : une colonne, la
   marque, le film, les modules, puis le stand. */
.scene {
  --marge: 16px;
  --ecart: 20px;
  min-height: 100dvh;
  padding: var(--marge);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: 'entete' 'lecteur' 'modules' 'stand';
  align-content: start;
  gap: var(--ecart);
}
.entete {
  grid-area: entete;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.lecteur {
  grid-area: lecteur;
}
.modules {
  grid-area: modules;
}
.stand {
  grid-area: stand;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ecran {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 20px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}
.ecran video {
  cursor: pointer;
}
.commandes {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}
@media (min-width: 640px) {
  .scene {
    --marge: 24px;
    --ecart: 24px;
  }
}

/* Sur un écran en largeur (tablette couchée, salon, ordinateur) : tout tient
   sans défilement. Le film à gauche, aussi grand que la hauteur le permet, et
   les cinq modules dans une colonne à droite, qui se partage la même
   hauteur. */
@media (min-width: 900px) and (orientation: landscape) {
  .scene {
    --entete: 44px;
    --pied: 64px;
    --commandes: 52px;
    --colonne: clamp(320px, 31vw, 520px);
    height: 100dvh;
    min-height: 0;
    grid-template-columns: minmax(0, 1fr) var(--colonne);
    grid-template-rows: var(--entete) minmax(0, 1fr) var(--pied);
    grid-template-areas: 'entete entete' 'lecteur modules' 'stand stand';
    column-gap: calc(var(--ecart) + 8px);
  }
  .lecteur {
    align-self: center;
    justify-self: center;
    width: min(100%, calc((100dvh - 2 * var(--marge) - var(--entete) - var(--pied) - 2 * var(--ecart) - var(--commandes)) * 16 / 9));
  }
  .modules {
    min-height: 0;
  }
}
@media (min-width: 1536px) and (orientation: landscape) {
  .scene {
    --marge: 36px;
    --ecart: 32px;
    --entete: 52px;
    --pied: 76px;
  }
}

/* Ce qu'on fait sur le stand : des boutons de verre, et la carte de sa
   commune, le geste que le stand propose d'abord, en blanc. */
.stand__lien {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 56px;
  padding: 0 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
  font-size: 15px;
  font-weight: 500;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease, transform 0.15s ease;
}
.stand__lien:hover {
  background: rgba(255, 255, 255, 0.16);
}
.stand__lien:active {
  transform: scale(0.97);
}
.stand__lien:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
.stand__lien--principal,
.stand__lien--principal:hover {
  background: #fff;
  color: var(--color-ink);
  box-shadow: none;
}
@media (min-width: 900px) and (orientation: landscape) {
  .stand__lien {
    min-height: 100%;
  }
}
@media (min-width: 1536px) and (orientation: landscape) {
  .stand__lien {
    font-size: 17px;
  }
}

/* Les boutons du lecteur et de la barre. */
.bouton,
.bouton-rond {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.3s ease-in-out;
}
.bouton {
  padding: 10px 16px;
}
.bouton-rond {
  width: 44px;
  height: 44px;
}
.bouton:hover,
.bouton-rond:hover {
  background: rgba(255, 255, 255, 0.2);
}
.bouton--plein,
.bouton--plein:hover {
  background: #fff;
  color: #111;
}
.reprise {
  transition: background-color 0.3s ease-in-out;
}

/* Le curseur de lecture : la part déjà lue en blanc plein, le reste en blanc
   voilé. --avance va de 0 à 1. */
.curseur {
  -webkit-appearance: none;
  appearance: none;
  height: 24px;
  background: transparent;
  cursor: pointer;
}
.curseur::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, #fff calc(var(--avance) * 100%), rgba(255, 255, 255, 0.25) 0);
}
.curseur::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, #fff calc(var(--avance) * 100%), rgba(255, 255, 255, 0.25) 0);
}
.curseur::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 50%;
  background: #fff;
}
.curseur::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 0;
  border-radius: 50%;
  background: #fff;
}

/* L'écran ouvert : la barre, puis ce qu'il montre sur toute la hauteur. */
.vue {
  animation: entree 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.vue__corps {
  position: relative;
  flex: 1;
  min-height: 0;
}
@keyframes entree {
  from { opacity: 0; transform: translateY(12px); }
}
@media (prefers-reduced-motion: reduce) {
  .vue { animation: none; }
}
</style>
