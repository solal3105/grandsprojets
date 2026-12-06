<script setup>
import { ArrowLeft01Icon, Alert02Icon, Cancel01Icon, NextIcon } from '@hugeicons/core-free-icons'
import { useElementSize } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { chargerCatalogue } from '@catalogue'
import BoutonTheme from '@/components/BoutonTheme.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import BandeauEtapes from '@/components/demo/BandeauEtapes.vue'
import EcranAccueil from '@/components/demo/EcranAccueil.vue'
import EcranFin from '@/components/demo/EcranFin.vue'
import Etabli from '@/components/demo/Etabli.vue'
import SceneDemo from '@/components/demo/SceneDemo.vue'
import { Button } from '@/components/ui/button'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import { useTheme } from '@admin/theme.js'
import { useAdresse } from '@/composables/demo/adresse.js'
import { useDemo } from '@/composables/demo/demo.js'
import { centreDe, lireCommune, mairieDe } from '@/lib/demo/communes.js'
import { VOILE_DE_NUIT } from '@/lib/demo/scene.js'
import { DEMANDE, EN_COUCHE, KIOSQUE, RETOUR, SALON, revenir, urlDeRetour } from '@/lib/demo/stand.js'

/* La démonstration (/demo/) : une commune tapée, sa carte des projets
 * construite sous les yeux du visiteur. Trois moments sur la même scène de
 * carte : l'accueil (le globe et les communes qui ont déjà la leur), la
 * génération (le bandeau en haut, l'établi en bas, la carte au milieu) et la
 * fin (les chiffres, l'adresse demandée, puis l'accès à la carte).
 *
 * Tenue par le stand (?kiosk=1), elle revient seule à l'accueil quand plus
 * personne ne la regarde, et rend la main à la page des cartes quand elle en
 * vient (?retour=). Le contrat du stand est décrit dans docs/cartes.md. */

// Chaque événement porte le mode de l'écran, pour séparer le stand du web
function mesure(evenement, proprietes = {}) {
  window.OPAnalytics?.capture?.(evenement, { ...proprietes, kiosk: KIOSQUE })
}
mesure.kiosque = KIOSQUE

const demo = useDemo({ mesure })
const { ecran, etat } = demo
const adresse = useAdresse({ mesure })
const { theme } = useTheme()
const telephone = useTelephone()
const sansAnimation = useSansAnimation()

const catalogue = shallowRef(null)
const initial = ref(DEMANDE.nom)
// L'accueil attend la commune demandée par l'adresse, pour l'écrire dans le champ
const pret = ref(!DEMANDE.code)

/* ─── La scène ─── */

/* Les voiles du haut et du bas suivent la lumière de la scène : quand la nuit
 * tombe sur la commune pendant l'attente, ils ne la blanchissent plus */
const clarteScene = ref(null)
const voileDeLaPage = computed(() => (clarteScene.value == null
  ? 'var(--background)'
  : `color-mix(in oklab, var(--background) ${Math.round(clarteScene.value * 100)}%, ${VOILE_DE_NUIT})`))

function surScenePrete(s) {
  demo.scene.value = s
  placerZoneLibre()
  if (catalogue.value) s.poserCommunes(catalogue.value.villes)
  if (ecran.value === 'accueil') s.accueil()
  else {
    // La génération est partie avant la carte (?auto=1) : la caméra la rejoint
    const centre = centreDe(etat.commune)
    if (centre) s.plonger({ ...centre, population: etat.commune.population || 0, mairie: mairieDe(etat.commune) })
  }
}

/* Les cadrages évitent ce que l'interface couvre : le bandeau et l'établi
 * pendant la génération, le panneau de fin sur le côté ou en bas */
const bandeau = ref()
const etabli = ref()
const panneauFin = ref()
const { height: hBandeau } = useElementSize(bandeau, undefined, { box: 'border-box' })
const { height: hEtabli } = useElementSize(etabli, undefined, { box: 'border-box' })
const { width: lFin, height: hFin } = useElementSize(panneauFin, undefined, { box: 'border-box' })

const zoneLibre = computed(() => {
  if (ecran.value === 'fin') {
    return telephone.value
      ? { top: 80, bottom: hFin.value + 24, left: 32, right: 32 }
      : { top: 96, bottom: 72, left: lFin.value + 72, right: 72 }
  }
  return { top: hBandeau.value + 48, bottom: hEtabli.value + 40, left: telephone.value ? 32 : 80, right: telephone.value ? 32 : 80 }
})
function placerZoneLibre() { demo.scene.value?.zoneLibre(zoneLibre.value) }
watch(zoneLibre, placerZoneLibre)

// Le panneau de fin posé, la vue d'ensemble se recale dans la place qu'il laisse
watch(ecran, async (e) => {
  if (e !== 'fin' || !etat.fin?.carte) return
  await nextTick()
  setTimeout(() => { placerZoneLibre(); demo.scene.value?.ensemble() }, 400)
})

/* ─── La fin : l'adresse, puis la carte ─── */

// Le projet que montre la caméra : pendant la visite, puis au survol final
const projetMontre = computed(() => etat.survol || etat.visite)

const urlCarte = computed(() => (etat.fin?.url ? new URL(etat.fin.url, window.location.origin).toString() : ''))
const nomFinal = computed(() => etat.fin?.communeNom || etat.commune?.nom || '')
// Sur le stand, le bouton mène à la page des cartes, qui ouvre la carte elle-même
const lienCarte = computed(() => (RETOUR && etat.fin?.ville ? urlDeRetour({ ouvrir: etat.fin.ville, nom: nomFinal.value }) : urlCarte.value))

function ouvrir(e) {
  mesure('demo_space_opened', { municipality: nomFinal.value || null })
  if (EN_COUCHE && etat.fin?.ville) {
    e.preventDefault()
    revenir({ ouvrir: etat.fin.ville, nom: nomFinal.value })
  } else if (KIOSQUE && !RETOUR) {
    // L'écran du stand reste sur la démo, la carte s'ouvre à côté
    e.preventDefault()
    window.open(urlCarte.value, '_blank', 'noopener')
  }
}

async function envoyerAdresse() {
  arreterMinuteurs()
  if (await adresse.envoyer(etat.fin, etat.commune)) lancerCompteARebours()
  else armerFiletAdresse()
}

/* ─── Les filets du stand ───
 * Un écran de salon ne reste jamais planté devant une commune que plus
 * personne ne regarde. Personne n'est emporté en pleine saisie : taper dans
 * un champ suspend tout. */
const SAISIE_MS = 60000 // accueil ouvert depuis la page des cartes, sans geste
const ADRESSE_MS = 120000 // fin sur le stand, adresse jamais donnée
const compteARebours = ref('')
let minuteurSaisie = 0
let minuteurAdresse = 0
let minuteurRebours = 0

function arreterMinuteurs() {
  clearTimeout(minuteurAdresse)
  clearTimeout(minuteurRebours)
  compteARebours.value = ''
}

function armerFiletSaisie() {
  clearTimeout(minuteurSaisie)
  if (RETOUR && ecran.value === 'accueil') minuteurSaisie = setTimeout(() => revenir(), SAISIE_MS)
}

// L'adresse n'est jamais déverrouillée par l'attente : le stand repart simplement à zéro
function armerFiletAdresse() {
  clearTimeout(minuteurAdresse)
  if (KIOSQUE && !adresse.etat.ouverte) minuteurAdresse = setTimeout(remettre, ADRESSE_MS)
}

/* Une fois la suite découverte : sur le stand, retour à l'accueil après 90 s ;
 * sur le web, la carte s'ouvre seule après 12 s */
function lancerCompteARebours() {
  clearTimeout(minuteurRebours)
  const surLeStand = KIOSQUE
  if (!surLeStand && !etat.fin?.carte) return
  let reste = surLeStand ? 90 : 12
  const tic = () => {
    compteARebours.value = surLeStand ? `L’écran revient à l’accueil dans ${reste} s.` : `La carte s’ouvre dans ${reste} s.`
    if (reste-- <= 0) {
      compteARebours.value = ''
      if (surLeStand) remettre()
      else window.location.href = lienCarte.value
      return
    }
    minuteurRebours = setTimeout(tic, 1000)
  }
  tic()
}

function saisieAdresse() {
  arreterMinuteurs()
  if (adresse.etat.erreur) adresse.etat.erreur = ''
  armerFiletAdresse()
}

watch(ecran, (e) => {
  clearTimeout(minuteurSaisie)
  arreterMinuteurs()
  if (e === 'fin') armerFiletAdresse()
  if (e === 'accueil') armerFiletSaisie()
})

/* ─── Lancer, revenir ─── */

function lancer(commune, options) {
  clearTimeout(minuteurSaisie)
  adresse.remettre()
  demo.lancer(commune, options)
}

function refaire() {
  if (etat.commune) lancer(etat.commune, { regen: true })
}

// L'accueil du stand est la page des cartes : on la lui rend
function remettre() {
  arreterMinuteurs()
  if (RETOUR) { revenir(); return }
  adresse.remettre()
  demo.remettre()
}

function basculerTheme() {
  nextTick(() => mesure('demo_theme_toggled', { theme: theme.value }))
}

/* ─── Démarrage ─── */

const GESTES = ['pointerdown', 'keydown', 'touchstart']
onMounted(async () => {
  if (RETOUR) {
    GESTES.forEach((g) => document.addEventListener(g, armerFiletSaisie, { passive: true, capture: true }))
    armerFiletSaisie()
  }
  chargerCatalogue()
    .then((c) => { catalogue.value = c; demo.scene.value?.poserCommunes(c.villes) })
    .catch(() => console.warn('[demo] catalogue des communes indisponible'))
  if (DEMANDE.code) {
    const commune = await lireCommune(DEMANDE.code)
    if (commune && DEMANDE.auto) lancer(commune, { regen: DEMANDE.regen })
    else if (commune) initial.value = commune.nom
    pret.value = true
  }
})

onBeforeUnmount(() => {
  GESTES.forEach((g) => document.removeEventListener(g, armerFiletSaisie, { capture: true }))
  clearTimeout(minuteurSaisie)
  arreterMinuteurs()
})

const fondu = computed(() => (sansAnimation.value ? {} : {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
}))
const glisse = (y) => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y },
  transition: { type: 'spring', stiffness: 220, damping: 28 },
})
</script>

<template>
  <div class="relative min-h-dvh overflow-x-hidden text-foreground" :style="{ '--voile-page': voileDeLaPage }">
    <SceneDemo @prete="surScenePrete" @clarte="(c) => (clarteScene = c)" />

    <!-- Le voile qui garde le texte lisible sur la carte : plein à l'accueil, aux bords ensuite -->
    <div
      class="pointer-events-none fixed inset-0 transition-opacity duration-1000"
      :class="ecran === 'accueil' ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    >
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_48%,color-mix(in_oklab,var(--background)_82%,transparent),color-mix(in_oklab,var(--background)_8%,transparent))]" />
    </div>
    <div
      class="pointer-events-none fixed inset-x-0 top-0 h-40 bg-linear-to-b from-(--voile-page)/70 to-transparent transition-opacity duration-1000"
      :class="ecran === 'accueil' ? 'opacity-0' : 'opacity-100'"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none fixed inset-x-0 bottom-0 h-64 bg-linear-to-t from-(--voile-page)/80 to-transparent transition-opacity duration-1000"
      :class="ecran === 'accueil' ? 'opacity-0' : 'opacity-100'"
      aria-hidden="true"
    />

    <!-- La barre de l'accueil -->
    <AnimatePresence>
      <Motion
        v-if="ecran === 'accueil'"
        key="barre"
        as="header"
        v-bind="fondu"
        class="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6"
      >
        <div class="verre rounded-full py-2 pr-4 pl-3">
          <Marque :lien="KIOSQUE ? '' : '/'" />
        </div>
        <div class="flex items-center gap-2">
          <Button v-if="RETOUR && !SALON" variant="outline" class="verre h-11 rounded-full border-0 px-4" @click="revenir()">
            <Icone :icone="ArrowLeft01Icon" class="size-4" />
            Revenir aux cartes
          </Button>
          <BoutonTheme class="verre size-11" @click="basculerTheme" />
        </div>
      </Motion>
    </AnimatePresence>

    <!-- La génération : le bandeau en haut (l'en-tête de la page), l'établi en bas, la carte entre les deux -->
    <AnimatePresence>
      <Motion
        v-if="ecran === 'generation'"
        key="bandeau"
        as="div"
        v-bind="glisse(-24)"
        class="fixed inset-x-0 top-0 z-20 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5"
      >
        <div ref="bandeau">
          <BandeauEtapes :etat="etat">
            <!-- Sur le stand, celui qui tient l'écran peut rendre la main pendant
                 la construction, sans attendre qu'elle finisse -->
            <template v-if="RETOUR && !SALON" #fin>
              <Button variant="outline" size="icon" class="size-11 shrink-0 rounded-full" aria-label="Revenir aux cartes" title="Revenir aux cartes" @click="revenir()">
                <Icone :icone="Cancel01Icon" class="size-5" />
              </Button>
            </template>
          </BandeauEtapes>
          <AnimatePresence>
            <Motion
              v-if="etat.avertissement"
              key="avertissement"
              as="p"
              v-bind="glisse(-8)"
              class="verre mx-auto mt-2 flex w-fit max-w-[min(42rem,100%)] items-center gap-2 rounded-full px-4 py-2 text-sm"
              role="status"
            >
              <Icone :icone="Alert02Icon" class="size-4 shrink-0 text-warning" />
              <span class="min-w-0 truncate">{{ etat.avertissement }}</span>
            </Motion>
          </AnimatePresence>
        </div>
      </Motion>
    </AnimatePresence>

    <main>
      <!-- L'accueil -->
      <AnimatePresence>
        <Motion v-if="ecran === 'accueil' && pret" key="accueil" as="div" v-bind="fondu" class="relative z-10">
          <EcranAccueil
            :catalogue="catalogue"
            :initial="initial"
            :focus-au-depart="!KIOSQUE || Boolean(initial)"
            @choisir="lancer"
          />
        </Motion>
      </AnimatePresence>

      <!-- Le titre du projet que montre la caméra, en grand -->
      <AnimatePresence>
        <Motion
          v-if="ecran === 'generation' && projetMontre"
          :key="projetMontre.title"
          as="p"
          class="pointer-events-none fixed inset-x-4 z-10 mx-auto max-w-3xl text-center text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance [text-shadow:0_2px_24px_var(--background)] sm:text-5xl"
          :style="{ bottom: `${hEtabli + 40}px` }"
          aria-live="polite"
          :initial="sansAnimation ? false : { opacity: 0, y: 20, filter: 'blur(10px)' }"
          :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
          :exit="sansAnimation ? undefined : { opacity: 0, y: -12, filter: 'blur(10px)' }"
          :transition="{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }"
        >
          {{ projetMontre.title }}
        </Motion>
      </AnimatePresence>

      <AnimatePresence>
        <Motion
          v-if="ecran === 'generation'"
          key="etabli"
          as="div"
          v-bind="glisse(32)"
          class="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
        >
          <div ref="etabli">
            <div v-if="etat.rejeu" class="mx-auto mb-2 flex max-w-5xl justify-end">
              <Button variant="outline" class="verre h-10 rounded-full border-0 px-4" @click="demo.passerRejeu">
                Passer l’animation
                <Icone :icone="NextIcon" class="size-4" />
              </Button>
            </div>
            <Etabli
              :plateau="demo.plateau.actuel.value"
              :cartes="demo.main.cartes.value"
              :vols="demo.main.vols.value"
              :compteurs="etat.compteurs"
              :couleur="etat.couleur"
              :travaille="!etat.survol"
            />
          </div>
        </Motion>
      </AnimatePresence>

      <!-- La fin : sur le côté sur ordinateur, la carte à droite ; en bas sur téléphone -->
      <AnimatePresence>
        <Motion
          v-if="ecran === 'fin' && etat.fin"
          key="fin"
          as="div"
          v-bind="glisse(telephone ? 40 : 24)"
          class="fixed inset-x-0 bottom-0 z-20 max-h-[88dvh] overflow-y-auto px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:inset-y-0 md:right-auto md:flex md:max-h-none md:w-[min(36rem,50vw)] md:items-center md:py-6 md:pl-6"
        >
          <div ref="panneauFin" class="w-full">
            <EcranFin
              :fin="etat.fin"
              :commune="etat.commune"
              :adresse="adresse"
              :lien-carte="lienCarte"
              :url-carte="urlCarte"
              :compte-a-rebours="compteARebours"
              @envoyer="envoyerAdresse"
              @saisie="saisieAdresse"
              @ouvrir="ouvrir"
              @autre="remettre"
              @refaire="refaire"
            />
          </div>
        </Motion>
      </AnimatePresence>
    </main>
  </div>
</template>
