<script setup>
import { useElementSize } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, reactive, ref, watch } from 'vue'
import { useScintillement } from '@/composables/cartes/scintillement.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { CONTOUR_FRANCE } from '@/lib/cartes/france.js'
import { dansLaVue, mercator, positionDansVue, urlAerienne, urlFrance, viewBoxDe, VUES_FRANCE } from '@/lib/cartes/ciel.js'

/* Le ciel : la France vue d'avion, les communes qui ont déjà leur carte
 * posées dessus en points, puis chaque commune mise en scène, vue d'en haut.
 *
 * Passer de la France à une commune est une plongée : la France grossit vers
 * le point de la commune en s'effaçant, la vue de la commune arrive d'un peu
 * plus près et se pose. D'une commune à l'autre, deux calques se relaient.
 * `versVille` ne rend la main qu'une fois l'image prête (ou après 4 s, la
 * scène se pose alors sur la teinte de la commune) : le texte et l'image
 * arrivent ensemble. Rien n'est animé hors transform et opacity : une
 * tablette modeste compose tout sur sa carte graphique. */
const props = defineProps({
  communes: { type: Array, default: () => [] },
  // Une commune s'allume de temps en temps, son nom à côté
  scintiller: { type: Boolean, default: false },
  // Les textes de la page sous lesquels aucun nom ne s'écrit
  eviter: { type: String, default: '[data-ciel-evite]' },
  // La nuit tombe un peu plus pour lire une scène de texte ou la saisie
  nuit: { type: Boolean, default: false },
})

const racine = ref()
const sansAnimation = useSansAnimation()
const { width: L, height: H } = useElementSize(racine)

// Le cadre suit la forme de la place : une colonne étroite prend le cadre portrait
const orientation = computed(() => (L.value && H.value && L.value / H.value < 0.9 ? 'portrait' : 'paysage'))
const vue = computed(() => VUES_FRANCE[orientation.value])

/* Le cadre couvre la place sans déformer l'image : la règle d'object-fit
 * cover, partagée par l'image et les points, qui restent alignés. */
const cadre = computed(() => {
  const ratio = vue.value.largeur / vue.value.hauteur
  const l = Math.max(L.value, H.value * ratio)
  return { width: `${Math.ceil(l)}px`, height: `${Math.ceil(l / ratio)}px` }
})

const points = computed(() => props.communes
  .filter((v) => dansLaVue(v.lat, v.lng, VUES_FRANCE.paysage))
  .map((v) => ({ slug: v.slug, nom: v.nom, ...mercator(v.lat, v.lng), lat: v.lat, lng: v.lng })))

/* Un nom ne s'écrit jamais sous un texte de la page : la place de
 * l'étiquette (au-dessus du point, centrée) est comparée, à chaque tirage,
 * à celle des éléments à éviter. Le cadre déborde la place (cover), centré. */
const ETIQUETTE = { gauche: 110, droite: 110, haut: 56, bas: 12 }
function accepte(p) {
  const zone = racine.value?.getBoundingClientRect()
  if (!zone?.width) return false
  const cl = parseFloat(cadre.value.width)
  const ch = parseFloat(cadre.value.height)
  const pos = positionDansVue(p.lat, p.lng, vue.value)
  const x = zone.left + pos.x * cl - (cl - zone.width) / 2
  const y = zone.top + pos.y * ch - (ch - zone.height) / 2
  const e = { gauche: x - ETIQUETTE.gauche, droite: x + ETIQUETTE.droite, haut: y - ETIQUETTE.haut, bas: y + ETIQUETTE.bas }
  if (e.gauche < zone.left || e.droite > zone.right || e.haut < zone.top || e.bas > zone.bottom) return false
  return ![...document.querySelectorAll(props.eviter)].some((el) => {
    const r = el.getBoundingClientRect()
    return r.width && e.gauche < r.right && e.droite > r.left && e.haut < r.bottom && e.bas > r.top
  })
}
const allumee = useScintillement(points, computed(() => props.scintiller), accepte)
const pointAllume = computed(() => points.value.find((p) => p.slug === allumee.value) || null)
const etiquette = computed(() => {
  const p = pointAllume.value
  if (!p) return null
  const pos = positionDansVue(p.lat, p.lng, vue.value)
  return { nom: p.nom, left: `${(pos.x * 100).toFixed(2)}%`, top: `${(pos.y * 100).toFixed(2)}%` }
})

/* ─── La France et les communes ─── */

const france = reactive({ on: true, plongee: false, origine: '50% 50%' })
const calques = reactive([{ ville: null, url: '', on: false, sansImage: false }, { ville: null, url: '', on: false, sansImage: false }])
let courant = -1
let jeton = 0

// L'image d'une commune se recadre quand la forme de la place change
watch(orientation, (o) => {
  for (const c of calques) if (c.ville) c.url = urlAerienne(c.ville.lat, c.ville.lng, o)
})

function attendre(url) {
  if (!url) return Promise.resolve(false)
  return new Promise((resolve) => {
    const img = new Image()
    const fin = (ok) => { clearTimeout(minuteur); resolve(ok) }
    const minuteur = setTimeout(() => fin(false), 4000)
    img.onload = () => fin(true)
    img.onerror = () => fin(false)
    img.decoding = 'async'
    img.src = url
  })
}

const prechargees = new Set()
/** Précharge la vue d'une commune, pendant que la scène en cours se lit */
function precharger(v) {
  const url = v ? urlAerienne(v.lat, v.lng, orientation.value) : ''
  if (!url || prechargees.has(url)) return
  prechargees.add(url)
  if (prechargees.size > 24) prechargees.delete(prechargees.values().next().value)
  const img = new Image()
  img.decoding = 'async'
  img.src = url
}

/** Plonge sur une commune ; rend la main quand sa vue est prête */
async function versVille(v) {
  const mien = ++jeton
  const suivant = (courant + 1) % 2
  const url = urlAerienne(v.lat, v.lng, orientation.value)
  const prete = await attendre(url)
  if (mien !== jeton) return false
  Object.assign(calques[suivant], { ville: v, url, sansImage: !prete, on: true })
  if (courant >= 0) calques[courant].on = false
  courant = suivant
  if (france.on) {
    const p = v.lat != null ? positionDansVue(v.lat, v.lng, vue.value) : { x: 0.5, y: 0.5 }
    Object.assign(france, { origine: `${(p.x * 100).toFixed(2)}% ${(p.y * 100).toFixed(2)}%`, plongee: true, on: false })
  }
  return true
}

/** Remonte vers la France : la commune s'efface, la France reprend sa place */
function versFrance() {
  jeton += 1
  if (courant >= 0) calques[courant].on = false
  courant = -1
  Object.assign(france, { plongee: false, on: true })
}

defineExpose({ versVille, versFrance, precharger })
</script>

<template>
  <div ref="racine" class="ciel absolute inset-0 overflow-hidden bg-neutral-300 dark:bg-neutral-950" :class="sansAnimation && 'ciel--immobile'" aria-hidden="true">
    <!-- La France vue d'avion, et ses communes -->
    <div
      class="ciel__calque"
      :class="{ 'is-on': france.on, 'is-plongee': france.plongee }"
      :style="{ transformOrigin: france.origine }"
    >
      <div class="ciel__cadre" :style="cadre">
        <img class="ciel__image ciel__image--lente" :src="urlFrance(orientation)" alt="" decoding="async" fetchpriority="high">
        <div class="ciel__image ciel__image--lente">
          <svg class="absolute inset-0 size-full overflow-visible" :viewBox="viewBoxDe(vue)" preserveAspectRatio="none" focusable="false">
            <path class="ciel__contour" :d="CONTOUR_FRANCE" vector-effect="non-scaling-stroke" />
            <circle
              v-for="p in points"
              :key="p.slug"
              class="ciel__point"
              :class="p.slug === allumee && 'is-on'"
              :cx="p.x.toFixed(0)"
              :cy="(-p.y).toFixed(0)"
              r="7000"
            />
          </svg>
          <AnimatePresence>
            <Motion
              v-if="etiquette"
              :key="etiquette.nom"
              as="span"
              class="ciel__etiquette"
              :style="{ left: etiquette.left, top: etiquette.top }"
              :initial="sansAnimation ? false : { opacity: 0, y: 6, filter: 'blur(4px)' }"
              :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
              :exit="sansAnimation ? undefined : { opacity: 0, y: -4, filter: 'blur(4px)' }"
              :transition="{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }"
            >
              {{ etiquette.nom }}
            </Motion>
          </AnimatePresence>
        </div>
      </div>
    </div>

    <!-- Les communes, vues d'en haut : deux calques qui se relaient -->
    <div
      v-for="(c, i) in calques"
      :key="i"
      class="ciel__calque ciel__calque--ville"
      :class="{ 'is-on': c.on, 'is-sans-image': c.sansImage }"
      :style="c.ville?.couleur ? { '--teinte': c.ville.couleur } : undefined"
    >
      <div class="ciel__cadre" :style="cadre">
        <img v-if="c.url" class="ciel__image" :src="c.url" alt="" decoding="async">
      </div>
    </div>

    <div class="ciel__voile" />
    <div class="ciel__nuit" :class="nuit && 'is-on'" />
  </div>
</template>

<style scoped>
.ciel { --plongee: cubic-bezier(0.7, 0, 0.25, 1); }
.ciel__calque {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 1.1s ease, transform 1.5s var(--plongee);
  will-change: transform, opacity;
}
.ciel__calque.is-on { opacity: 1; }
/* La plongée : la France grossit vers la commune pendant qu'elle s'efface */
.ciel__calque.is-plongee {
  transform: scale(3.4);
  transition: transform 1.6s var(--plongee), opacity 1.1s ease 0.35s;
}
/* La commune arrive d'un peu plus près et se pose */
.ciel__calque--ville { transform: scale(1.14); }
.ciel__calque--ville.is-on { transform: none; }
/* Sans image (service injoignable) : la teinte de la commune tient l'écran */
.ciel__calque--ville.is-sans-image { background: color-mix(in oklab, var(--teinte, var(--mod-carte)) 30%, var(--color-neutral-950)); }
.ciel__calque--ville.is-sans-image .ciel__image { visibility: hidden; }

/* Le cadre porte l'image et les points, centré ; il dérive lentement : le
 * seul mouvement continu de la page */
.ciel__cadre {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
.ciel__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: derive 52s ease-in-out infinite alternate;
}
.ciel__image--lente { animation-duration: 70s; }
@keyframes derive {
  from { transform: scale(1.03) translate3d(-0.8%, 0.5%, 0); }
  to { transform: scale(1.12) translate3d(1%, -0.7%, 0); }
}

.ciel__contour {
  fill: none;
  stroke: rgb(255 255 255 / 0.5);
  stroke-width: 1.2px;
  stroke-linejoin: round;
}
.op-racine:not(.dark) .ciel__contour { stroke: color-mix(in oklab, var(--foreground) 40%, transparent); }
.ciel__point {
  fill: var(--mod-carte);
  stroke: var(--mod-carte);
  stroke-opacity: 0.22;
  stroke-width: 7000;
  transition: r 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.ciel__point.is-on {
  r: 15000px;
  fill: #fff;
  stroke-opacity: 0.45;
  animation: halo 1.6s ease-in-out infinite;
}
@keyframes halo {
  0%, 100% { stroke-width: 14000; }
  50% { stroke-width: 46000; }
}
.ciel__etiquette {
  position: absolute;
  translate: -50% calc(-100% - 22px);
  padding: 0.3rem 0.75rem;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.94);
  color: #0a0a0a;
  font-size: clamp(0.8125rem, 0.9vw, 1.0625rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  box-shadow: 0 8px 24px -8px rgb(0 0 0 / 0.5);
}

/* Le voile assure la lecture : plein du côté du texte (à gauche en paysage,
 * en bas en portrait), léger sur l'image */
.ciel__voile {
  position: absolute;
  inset: 0;
  --v: 10 10 10;
  background:
    linear-gradient(90deg, rgb(var(--v) / 0.9) 0%, rgb(var(--v) / 0.62) 34%, rgb(var(--v) / 0.12) 62%, rgb(var(--v) / 0.28) 100%),
    linear-gradient(0deg, rgb(var(--v) / 0.92) 0%, rgb(var(--v) / 0.5) 22%, rgb(var(--v) / 0) 48%),
    linear-gradient(180deg, rgb(var(--v) / 0.55) 0%, rgb(var(--v) / 0) 22%);
}
@media (orientation: portrait) {
  .ciel__voile {
    background:
      linear-gradient(0deg, rgb(var(--v) / 0.94) 0%, rgb(var(--v) / 0.86) 45%, rgb(var(--v) / 0.4) 62%, rgb(var(--v) / 0) 74%),
      linear-gradient(180deg, rgb(var(--v) / 0.55) 0%, rgb(var(--v) / 0) 22%);
  }
}
.op-racine:not(.dark) .ciel__voile { --v: 244 245 247; }
.ciel__nuit {
  position: absolute;
  inset: 0;
  background: rgb(10 10 10 / 0.66);
  opacity: 0;
  transition: opacity 0.9s ease;
}
.op-racine:not(.dark) .ciel__nuit { background: rgb(244 245 247 / 0.7); }
.ciel__nuit.is-on { opacity: 1; }

.ciel--immobile .ciel__image, .ciel--immobile .ciel__point.is-on { animation: none; }
.ciel--immobile .ciel__calque { transition-duration: 0.01s; }
</style>
