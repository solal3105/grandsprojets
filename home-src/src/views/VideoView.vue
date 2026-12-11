<template>
  <!-- L'écran de salon. Un seul accueil : la vidéo en boucle, les cinq modules
       et ce qu'on fait sur le stand. Chaque lien ouvre la chose elle-même, jamais une page de
       présentation : l'outil d'un module (l'assistant pour le Diagnostic),
       l'écran des communes, la carte postale, le générateur d'arrêtés, la roue des lots,
       l'estimation des prix. L'écran ouvert prend tout l'écran,
       sous une barre unique dont le seul bouton de retour remonte d'un cran, et
       tout se referme quand plus personne n'y touche. On ne change jamais de
       page, et rien de ce que montrent les écrans ne peut en faire sortir : le
       plein écran tient du début à la fin, et le geste retour de l'appareil
       referme l'écran ouvert au lieu de quitter la page. Page hors du menu, du
       plan du site et des moteurs. -->
  <div class="page-video relative isolate min-h-dvh bg-ink text-white">
    <h1 class="sr-only">L'écran du stand d'Open Projets</h1>

    <!-- L'accueil, comme les autres écrans du stand : la marque en haut à
         gauche, le plein écran en haut à droite. Sur un écran en largeur, deux
         colonnes alignées en haut comme en bas : le film, et juste dessous ce
         qu'on fait sur le stand, à sa largeur ; à côté, les cinq modules sur
         toute la hauteur. Sur un écran en hauteur, les modules passent sous le
         film, et le stand sous les modules. -->
    <div class="scene" :inert="ouverte ? '' : null">
      <header class="entete">
        <span class="inline-flex items-center gap-2.5">
          <LogoSvg variant="symbole" alt="" :width="34" :height="32" class="h-8 w-auto" />
          <span class="text-accroche font-semibold tracking-tight">Open Projets</span>
        </span>
        <!-- Le seul plein écran du salon : il vise la page entière, et tient
             donc pour tous les écrans qu'on ouvre ensuite. -->
        <Bouton
          variante="sombre"
          taille="icone"
          :aria-label="ecran.plein.value ? 'Quitter le plein écran' : 'Passer en plein écran'"
          @click="basculerPleinEcran"
        >
          <Icone :icone="ecran.plein.value ? MinimizeScreenIcon : FullScreenIcon" />
        </Bouton>
      </header>

      <LecteurSalon
        ref="lecteur"
        class="lecteur"
        :src="filmAccueil.fichier"
        :affiche="filmAccueil.affiche"
        libelle="Le film du Diagnostic terrain : l'assistant répond aux questions d'une collectivité sur son territoire, avec ses sources et la carte."
        nom="la vidéo"
        :duree="filmAccueil.duree"
        boucle
        sans-barre
      />

      <!-- Les liens gardent une adresse : un appui ordinaire ouvre l'écran ici,
           un clic avec Cmd, Ctrl ou la molette l'ouvre dans un nouvel onglet. -->
      <SalonModules class="modules" :vues="vuesModules" :en-pause="!!ouverte" @ouvrir="ouvrir" />

      <nav class="stand" aria-label="Sur le stand">
        <a
          v-for="v in vuesStand"
          :key="v.key"
          :href="v.lien"
          class="stand__lien"
          @click="ouvrir($event, v)"
        >
          <!-- L'icône de la roue est la roue elle-même, aux couleurs de ses lots -->
          <span class="stand__contenu">
            <svg v-if="v.key === 'roue'" class="stand__icone" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">
              <path v-for="q in quartiersRoue" :key="q.d" :d="q.d" :fill="q.teinte" />
              <circle r="0.3" fill="#fff" />
              <circle r="0.12" fill="#111" />
            </svg>
            <Icone v-else :icone="v.icone" class="stand__icone" aria-hidden="true" />
            <span class="stand__nom">{{ v.court }}</span>
          </span>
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
        <Bouton ref="boutonRetour" variante="sombre" class="shrink-0 whitespace-nowrap" @click="reculer">
          <Icone :icone="ArrowLeft02Icon" />
          {{ libelleRetour }}
        </Bouton>
        <div class="flex-1 min-w-0">
          <h2 id="titre-vue" class="truncate font-heading font-semibold text-corps sm:text-base">{{ titreVue }}</h2>
          <p v-if="consigneVue" class="mt-0.5 text-legende leading-snug text-white/70 line-clamp-2">{{ consigneVue }}</p>
        </div>
        <Bouton v-if="actionVue" variante="clair" class="shrink-0 whitespace-nowrap" @click="agir">
          {{ actionVue }}
        </Bouton>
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
            <Icone :icone="Loading03Icon" class="w-4 h-4 animate-spin" />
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
              Nous revenons à la vidéo dans {{ pluriel(rappel, 'seconde', 'secondes') }}.
            </p>
            <Bouton class="mt-4" @click="toucher">Rester sur cet écran</Bouton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import Bouton from '@/components/Bouton.vue'
import LogoSvg from '@/components/LogoSvg.vue'
import { pluriel } from '@admin/nombres.js'
import { useCalme, useEcranAllume, usePleinEcran } from '@admin/tablette.js'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft02Icon, CalculatorIcon, FullScreenIcon, Loading03Icon, Location01Icon, Mail01Icon, MinimizeScreenIcon, StampIcon, Video01Icon } from '@hugeicons/core-free-icons'
import { modules, ARRETE_URL, ARRETE_STAND_URL, DIAGNOSTIC_ESSAI_STAND_URL } from '../data/modules.js'
import { lotsRoue } from '../data/roue.js'
import { filmsModules } from '../data/filmsModules.js'

// La vidéo de l'accueil, en boucle et muette : le film du Diagnostic terrain,
// dont les sous-titres sont dans l'image (salon de Dijon, décembre 2026).
const filmAccueil = filmsModules.diagnostic
import { useGardeHorsLigne } from '../composables/useGardeHorsLigne.js'
import { CARTE_POSTALE_URL, KIOSK_URL, SALON_CARTE_POSTALE_PATH, SALON_COMMUNES_PATH, SITE_URL, spaceUrl } from '@/data/siteUrls.js'
import SalonFilms from '../components/SalonFilms.vue'
import LecteurSalon from '../components/LecteurSalon.vue'
import SalonModules from '../components/SalonModules.vue'

/* ---- Les écrans ----
 *
 * `court` est le nom sous l'icône, `titre` celui de la barre, `url` ce que
 * montre le cadre, `lien` l'adresse du lien pour qui l'ouvre dans un nouvel
 * onglet. `liens` dit ce que le cadre laisse suivre : `outil` garde la
 * navigation de l'outil dans son cadre, `page` n'accepte que la page
 * elle-même, `communes` laisse l'écran des communes tenir les siens, `films`
 * montre les films des modules, sans cadre. `fond` est
 * la couleur sous le cadre pendant qu'il se charge. */

// La clé du stand suit jusqu'à l'écran de génération, où elle lève le quota de
// constructions par adresse IP (docs/demo.md). L'essai du Diagnostic n'en a pas
// besoin : ouvert d'ici, il a le crédit du stand. Ouvrir une
// fois /video?k=... sur la tablette suffit : elle la garde, et la clé quitte
// l'adresse (onMounted) pour ne pas finir dans la mesure d'audience.
const CLE_STAND = 'op-salon-cle-stand'
const cleStand = (() => {
  const recue = (new URLSearchParams(window.location.search).get('k') || '').slice(0, 80)
  try {
    if (recue) localStorage.setItem(CLE_STAND, recue)
    return recue || localStorage.getItem(CLE_STAND) || ''
  } catch {
    return recue
  }
})()
const avecCle = (url) => (cleStand ? `${url}&k=${encodeURIComponent(cleStand)}` : url)

// Le Diagnostic n'a pas d'espace de démonstration public : sur le salon, son
// bouton ouvre son essai public, neuf pour chaque visiteur.
const demosSalon = {
  participer: {
    url: spaceUrl('metropole-lyon', 'participer'),
    consigne: "Les signalements publiés sur l'espace de démonstration de la Métropole de Lyon. Ouvrez-en un, ou signalez un problème.",
  },
  diagnostic: {
    url: DIAGNOSTIC_ESSAI_STAND_URL,
    consigne: "Cherchez votre commune, puis posez votre question : l'assistant répond avec les données publiques du territoire, ses sources et la carte.",
  },
}

const vuesModules = modules.map((m) => ({ ...m, demo: demosSalon[m.key] || m.demo })).map((m) => ({
  key: m.key,
  court: m.short,
  titre: m.name,
  socle: m.tone.socle,
  icone: m.icon,
  capture: m.capture.src,
  distinction: !!m.distinction,
  url: m.demo?.url || null,
  lien: m.demo?.url || `/${m.key}`,
  consigne: m.demo?.consigne || null,
  liens: 'outil',
  fond: 'clair',
}))

const commune = {
  key: 'commune', court: 'Ma commune', titre: 'Voir la carte de votre commune', icone: Location01Icon,
  url: avecCle(SALON_COMMUNES_PATH),
  lien: KIOSK_URL, liens: 'communes', fond: 'sombre',
}
const films = {
  key: 'films', court: 'Films', titre: "Regarder le film d'un module", icone: Video01Icon,
  lien: '/video', liens: 'films', fond: 'sombre',
  consigne: 'Touchez un module pour lancer son film, avec le son.',
}
const vuesStand = [
  films,
  commune,
  {
    key: 'carte-postale', court: 'Carte postale', titre: 'Imprimer la carte postale de votre commune', icone: Mail01Icon,
    url: SALON_CARTE_POSTALE_PATH, lien: CARTE_POSTALE_URL, liens: 'page', fond: 'sombre',
    consigne: "Cherchez votre commune, puis remontez le temps sur la frise : de la carte de Cassini à la photo d'aujourd'hui.",
  },
  {
    key: 'arretes', court: 'Arrêtés', titre: 'Générer un arrêté de circulation ou de voirie', icone: StampIcon,
    url: ARRETE_STAND_URL, lien: ARRETE_URL, liens: 'outil', fond: 'clair',
    consigne: 'Touchez « Créer mon arrêté gratuitement » et choisissez ce que vous avez prévu : votre arrêté se rédige sous vos yeux, sans compte.',
  },
  { key: 'roue', court: 'Roue des lots', titre: 'Tourner la roue des lots', url: '/roue', lien: '/roue', liens: 'page', fond: 'sombre' },
  {
    key: 'tarification', court: 'Tarification', titre: "Estimer le prix d'Open Projets", icone: CalculatorIcon,
    url: '/tarification?salon=1', lien: '/tarification', liens: 'page', fond: 'clair',
  },
]

// Tout ce que montre le stand reste sur la tablette : la vidéo de l'accueil
// d'abord, puis les autres films des modules, et chaque écran qu'on y ouvre.
useGardeHorsLigne({
  films: [
    filmAccueil.fichier,
    filmAccueil.affiche,
    ...Object.values(filmsModules).flatMap((f) => [f.affiche, f.sousTitres, f.fichier]),
  ],
  pages: ['/video', ...[...vuesModules, ...vuesStand].map((v) => v.url)],
})

/* L'icône de la roue : huit quartiers aux couleurs des lots. */
const quartiersRoue = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4
  const b = ((i + 1) * Math.PI) / 4
  const point = (t) => `${Math.sin(t).toFixed(3)} ${(-Math.cos(t)).toFixed(3)}`
  return { d: `M0 0 L${point(a)} A1 1 0 0 1 ${point(b)} Z`, teinte: lotsRoue[i % lotsRoue.length].teinte }
})

const lecteur = ref(null)
const cadre = ref(null)
const ecranFilms = ref(null)
const boutonRetour = ref(null)

// Au retour sur l'onglet, la vidéo repart si le navigateur l'a mise en pause
// pendant qu'elle était cachée, jamais si on l'a arrêtée exprès.
function reprendre() {
  if (document.visibilityState === 'visible' && !ouverte.value) lecteur.value?.relancer()
}

// L'écran reste allumé : sur un stand, une tablette en veille ne montre rien.
useEcranAllume()

/* ---- Le plein écran ----
 *
 * Il vise la page entière : comme on n'en change jamais, il tient pour tous
 * les écrans qu'on ouvre. Une fois demandé par son bouton, seul ce bouton le
 * quitte. Une sortie imposée par l'appareil (le geste retour d'Android, Échap
 * tenu sur un clavier) se répare au geste suivant, où qu'il ait lieu, et la
 * demande survit à un rechargement de l'onglet. L'iPhone ne sait mettre en
 * plein écran que la vidéo, avec son propre lecteur : c'est ce qu'il obtient. */

const CLE_PLEIN = 'op-salon-plein-ecran'
const ecran = usePleinEcran()
let pleinVoulu = false

function vouloirPlein(oui) {
  pleinVoulu = oui
  try {
    if (oui) sessionStorage.setItem(CLE_PLEIN, '1')
    else sessionStorage.removeItem(CLE_PLEIN)
  } catch { /* stockage indisponible : la demande vaut pour la page ouverte */ }
}
function basculerPleinEcran() {
  if (ecran.plein.value) {
    vouloirPlein(false)
    ecran.sortir()
  } else if (!ecran.possible.value) {
    lecteur.value?.video?.webkitEnterFullscreen?.()
  } else {
    vouloirPlein(true)
    ecran.entrer()
    armerGarde()
  }
}
// Le navigateur n'accorde le plein écran que dans un geste du visiteur : c'est
// là qu'on le rétablit.
function retablirPleinEcran() {
  if (pleinVoulu && !ecran.plein.value && ecran.possible.value) ecran.entrer()
}
// Sur un clavier, Échap remonte alors d'un cran au lieu de sortir du plein
// écran ; le tenir appuyé en sort toujours (Chrome et Edge sur ordinateur).
watch(ecran.plein, (oui) => { if (oui) navigator.keyboard?.lock?.(['Escape']).catch(() => {}) })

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
  if (!ouverte.value) {
    reprendreApres = !!lecteur.value?.enLecture()
    lecteur.value?.pause()
  }
  etape.value = { niveau: 0 }
  chargee.value = false
  cadreDistant = false
  lienBloque.value = ''
  ouverte.value = vue
  marquerEcran(vue)
  toucher()
  document.documentElement.classList.add('overflow-hidden')
  nextTick(() => boutonRetour.value?.$el?.focus())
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
  if (reprendreApres || motif === 'veille') lecteur.value?.relancer({ forcer: motif === 'veille' })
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
let cadreDistant = false

function tic() {
  // Un geste fait dans un cadre d'un autre site ne nous parvient pas, mais il
  // active aussi cette page : c'est à ce signe qu'on y rétablit le plein écran
  if (navigator.userActivation?.isActive) retablirPleinEcran()
  if (!ouverte.value) return
  const delai = etape.value.attente ? VEILLE.attente : cadreDistant ? VEILLE.distant : VEILLE.calme
  if (ecoule(delai, VEILLE.prevenir)) fermer('veille')
}
const { rappel, toucher, ecoule, brancher } = useCalme({ chaqueSeconde: tic })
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
  brancher(doc)
  doc.addEventListener('click', retablirPleinEcran, true)
  // L'écran des communes tient ses liens et sa touche Échap lui-même
  if (vue.liens === 'communes') return
  surveillerLiens(doc, el.contentWindow, vue)
  doc.addEventListener('keydown', toucheClavier)
}

onMounted(() => {
  try {
    pleinVoulu = sessionStorage.getItem(CLE_PLEIN) === '1'
  } catch { /* stockage indisponible */ }
  // Rechargée avec un écran dans son adresse, la page repart de l'accueil
  demarquerEcran()
  if (route.query.k) {
    const query = { ...route.query }
    delete query.k
    router.replace({ query })
  }
  document.addEventListener('visibilitychange', reprendre)
  document.addEventListener('keydown', toucheClavier)
  window.addEventListener('click', retablirPleinEcran, true)
  window.addEventListener('keydown', retablirPleinEcran, true)
  window.addEventListener('blur', focusCadre)
  window.addEventListener('message', recevoir)
  // Le fond de la fenêtre suit aussi, pour les rebonds de défilement.
  document.documentElement.classList.add('bg-ink')
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', reprendre)
  document.removeEventListener('keydown', toucheClavier)
  window.removeEventListener('click', retablirPleinEcran, true)
  window.removeEventListener('keydown', retablirPleinEcran, true)
  window.removeEventListener('blur', focusCadre)
  window.removeEventListener('message', recevoir)
  clearTimeout(minuteurLien)
  document.documentElement.classList.remove('bg-ink', 'overflow-hidden')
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
  --rayon: 20px;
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
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
@media (min-width: 640px) {
  .scene {
    --marge: 24px;
    --ecart: 24px;
  }
}

/* Sur un écran en largeur (tablette couchée, salon, ordinateur) : tout tient
   sans défilement, au centre de l'écran, sur une seule grille. Le film prend
   la largeur que la hauteur lui laisse, le stand se range dessous à la même
   largeur, et les cinq modules occupent à côté la hauteur des deux. */
@media (min-width: 900px) and (orientation: landscape) {
  .scene {
    --entete: 44px;
    --pied: 64px;
    --colonne: clamp(320px, 31vw, 520px);
    /* La plus grande largeur que la hauteur de l'écran laisse au film */
    --film: calc((100dvh - 2 * var(--marge) - var(--entete) - 2 * var(--ecart) - var(--pied)) * 16 / 9);
    height: 100dvh;
    min-height: 0;
    grid-template-columns: minmax(0, var(--film)) var(--colonne);
    grid-template-rows: var(--entete) auto var(--pied);
    grid-template-areas: 'entete entete' 'lecteur modules' 'stand modules';
    justify-content: center;
    align-content: center;
  }
  .modules {
    min-height: 0;
  }
  .stand {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 12px;
  }
}
@media (min-width: 1536px) {
  .scene {
    --rayon: 24px;
  }
}
@media (min-width: 1536px) and (orientation: landscape) {
  .scene {
    --marge: 36px;
    --ecart: 28px;
    --entete: 52px;
    --pied: 72px;
  }
}

/* Ce qu'on fait sur le stand : des cases égales, en verre, arrondies comme
   les panneaux des modules. Aucune ne passe devant les autres : la couleur
   reste aux modules. Une case étroite met son icône au-dessus du nom. */
.stand__lien {
  container-type: inline-size;
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 64px;
  border-radius: var(--rayon);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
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
.stand__contenu {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  padding: 0 12px;
  font-size: 15px;
}
.stand__icone {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
.stand__nom {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (min-width: 900px) and (orientation: landscape) {
  .stand__lien {
    min-height: 0;
  }
}
@media (min-width: 1536px) and (orientation: landscape) {
  .stand__contenu {
    gap: 12px;
    font-size: 17px;
  }
  .stand__icone {
    width: 24px;
    height: 24px;
  }
}
/* Après les tailles d'écran : une case étroite l'emporte sur elles */
@container (max-width: 170px) {
  .stand__contenu {
    flex-direction: column;
    gap: 6px;
    padding: 6px;
    font-size: 13px;
    line-height: 1.15;
    text-align: center;
  }
  .stand__nom {
    white-space: normal;
  }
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
