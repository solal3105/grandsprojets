<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { useElementSize } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { ArrowHorizontalIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { BORNES, borner, decoupe, placesDesEtiquettes } from '@/lib/carte-postale/comparaison.js'
import { FORMAT } from '@/lib/carte-postale/format.js'

/* Deux époques sur la photo de la carte postale. La seconde a sa propre carte,
 * que la scène crée dans `conteneur`, posée exactement sur la première : la
 * découpe n'en montre que la part voulue, à droite du curseur ou dans le
 * cercle. Le trait, l'anneau et les étiquettes sont ceux du papier
 * (comparaison.js) ; seules les poignées n'existent qu'à l'écran.
 *
 * Seules les poignées prennent le pointeur : celle du curseur, le cercle et le
 * point de sa taille. Ailleurs, la carte du dessous garde la main, et une
 * molette tournée au-dessus d'une poignée lui revient (`molette`). Changer de
 * forme referme la découpe, puis ouvre l'autre : un cercle ne se change pas en
 * rideau d'un coup. */
const props = defineProps({
  // La forme de la comparaison, `null` quand la carte n'a qu'une époque
  forme: { type: String, default: null },
  // La seconde époque est arrivée : la découpe peut s'ouvrir
  ouverte: { type: Boolean, default: false },
  // Le nom de chaque époque, posé sur sa partie : la première, puis la seconde
  etiquettes: { type: Array, default: () => [] },
  sansAnimation: { type: Boolean, default: false },
})
// La part de chaque forme, gardée quand on passe de l'une à l'autre
const parts = defineModel('parts', { type: Object, required: true })
const emit = defineEmits(['molette'])

const racine = ref()
const conteneur = ref()
defineExpose({ conteneur })
const { width: largeur, height: hauteur } = useElementSize(racine)

const DUREE = 550
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

// La forme dessinée : elle reste le temps que sa découpe se referme
const montree = ref(props.forme)
const enChangement = ref(false)
let changement = 0
watch(() => props.forme, async (forme, avant) => {
  const moi = ++changement
  if (!forme) return
  if (!avant || !props.ouverte || props.sansAnimation) {
    montree.value = forme
    enChangement.value = false
    return
  }
  enChangement.value = true
  await attendre(DUREE * 0.6)
  if (moi !== changement) return
  montree.value = forme
  enChangement.value = false
})

const part = computed(() => montree.value && parts.value[montree.value])
const visible = computed(() => props.ouverte && !!props.forme && !enChangement.value && largeur.value > 0)

// La poignée tenue : pendant un geste, la découpe suit le doigt sans transition
const tenue = ref(null)
const decoupee = computed(() => ({
  clipPath: decoupe(montree.value, part.value, largeur.value, visible.value),
  transition: tenue.value || props.sansAnimation ? 'none' : `clip-path ${DUREE}ms cubic-bezier(0.16, 1, 0.3, 1)`,
}))

function regler(suivante) {
  if (!montree.value || !largeur.value) return
  parts.value = { ...parts.value, [montree.value]: borner(montree.value, suivante, hauteur.value / largeur.value) }
}

// La photo change de hauteur (le bandeau) : le cercle reste entier dedans
watch([largeur, hauteur], ([l, h]) => {
  if (!l || !h) return
  const cercle = borner('cercle', parts.value.cercle, h / l)
  if (['x', 'y', 'r'].some((k) => cercle[k] !== parts.value.cercle[k])) parts.value = { ...parts.value, cercle }
})

// Les gestes : on tient une poignée, la part suit le déplacement depuis la prise
let prise = null
function saisir(e, geste) {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  e.currentTarget.setPointerCapture?.(e.pointerId)
  prise = { geste, boite: racine.value.getBoundingClientRect(), x: e.clientX, y: e.clientY, part: { ...part.value } }
  tenue.value = geste
}
function glisser(e) {
  if (!prise) return
  const { geste, boite, part: p } = prise
  if (geste === 'taille') {
    const centre = { x: boite.left + p.x * boite.width, y: boite.top + p.y * boite.height }
    return regler({ ...p, r: Math.hypot(e.clientX - centre.x, e.clientY - centre.y) / boite.width })
  }
  const dx = (e.clientX - prise.x) / boite.width
  const dy = (e.clientY - prise.y) / boite.height
  regler(geste === 'curseur' ? { x: p.x + dx } : { ...p, x: p.x + dx, y: p.y + dy })
}
function lacher() {
  prise = null
  tenue.value = null
}

/* Au clavier : les flèches règlent la poignée qui a le focus, Maj pour aller
 * plus vite ; Début et Fin mènent le curseur et la taille à leurs bornes. */
const PAS = 0.02
function clavier(e, geste) {
  const pas = e.shiftKey ? PAS * 4 : PAS
  const p = { ...part.value }
  if (geste === 'deplacer') {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || []
    if (dx === undefined) return
    p.x += dx * pas
    p.y += dy * pas
  } else {
    const cle = geste === 'taille' ? 'r' : 'x'
    const sens = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -Infinity, End: Infinity }[e.key]
    if (sens === undefined) return
    p[cle] = Number.isFinite(sens) ? p[cle] + sens * (geste === 'taille' ? pas / 2 : pas) : sens
  }
  e.preventDefault()
  regler(p)
}

// Les places, en pixels de la photo
const cercle = computed(() => {
  if (montree.value !== 'cercle' || !largeur.value) return null
  const { x, y, r } = part.value
  const rayon = r * largeur.value
  const cx = x * largeur.value
  const cy = y * hauteur.value
  return {
    style: { left: `${cx - rayon}px`, top: `${cy - rayon}px`, width: `${rayon * 2}px`, height: `${rayon * 2}px` },
    // Le point de la taille, en bas à droite de l'anneau
    point: { left: `${cx + rayon * Math.SQRT1_2}px`, top: `${cy + rayon * Math.SQRT1_2}px` },
  }
})
const DECALAGE = { debut: '0 0', fin: '-100% 0', milieu: '-50% 0' }
const etiquettesPosees = computed(() => {
  if (!montree.value || !largeur.value) return []
  return placesDesEtiquettes(montree.value, part.value, largeur.value, hauteur.value)
    .map(({ x, y, ancre }, i) => ({ texte: props.etiquettes[i], style: { left: `${x}px`, top: `${y}px`, translate: DECALAGE[ancre] } }))
})
const pourcent = (v) => Math.round(v * 100)

const APPARITION = computed(() => (props.sansAnimation
  ? { initial: false, animate: { opacity: 1 } }
  : { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.6 }, transition: { type: 'spring', bounce: 0.3, duration: 0.5 } }))
const POIGNEE = 'pointer-events-auto absolute z-1 touch-none outline-none focus-visible:ring-4 focus-visible:ring-white/70'
</script>

<template>
  <div
    ref="racine"
    class="pointer-events-none absolute inset-0"
    :style="{ '--trait': `max(1.5px, calc(var(--cp-l) * ${FORMAT.trait}))` }"
  >
    <!-- La seconde époque : sa carte entière, dont la découpe ne montre que la part
         (Mapbox impose `position: relative` à son conteneur : il prend la taille de son cadre) -->
    <div data-seconde-epoque class="absolute inset-0" :style="decoupee">
      <div ref="conteneur" class="size-full" />
    </div>

    <!-- Ce qui s'imprime aussi : la limite des deux époques et leurs noms, sous le voile comme sur le papier -->
    <AnimatePresence>
      <Motion
        v-if="visible"
        :key="montree"
        class="absolute inset-0"
        :initial="sansAnimation ? false : { opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0, transition: { duration: 0.2 } }"
        :transition="{ duration: 0.4, delay: sansAnimation ? 0 : 0.25 }"
        aria-hidden="true"
      >
        <span
          v-if="montree === 'curseur'"
          class="absolute inset-y-0 w-(--trait) -translate-x-1/2 bg-white shadow-[0_0_0_1px_var(--filet)]"
          :style="{ left: `${part.x * 100}%` }"
        />
        <span
          v-for="(e, i) in etiquettesPosees"
          :key="i"
          data-etiquette
          class="absolute flex h-[1.9em] items-center rounded-full bg-(--etiquette) px-[0.8em] text-[max(11px,calc(var(--cp-l)*0.028))] leading-none font-semibold whitespace-nowrap text-white"
          :style="e.style"
        >{{ e.texte }}</span>
      </Motion>
    </AnimatePresence>

    <template v-if="visible && cercle">
      <!-- Le cercle : son anneau se prend pour le déplacer, sa carte reste celle de la seconde époque -->
      <div
        data-poignee="cercle"
        role="application"
        aria-roledescription="cercle déplaçable"
        aria-label="Le cercle de la seconde époque : flèches pour le déplacer"
        tabindex="0"
        class="pointer-events-auto absolute cursor-grab touch-none rounded-full border-(length:--trait) border-white shadow-[0_0_0_1px_var(--filet),inset_0_0_0_1px_var(--filet)] outline-none focus-visible:ring-4 focus-visible:ring-white/70 active:cursor-grabbing"
        :style="cercle.style"
        @pointerdown="saisir($event, 'deplacer')"
        @pointermove="glisser"
        @pointerup="lacher"
        @pointercancel="lacher"
        @keydown="clavier($event, 'deplacer')"
        @wheel="emit('molette', $event)"
      />
    </template>

    <AnimatePresence>
      <Motion
        v-if="visible && montree === 'curseur'"
        key="poignee-curseur"
        as="div"
        data-poignee="curseur"
        role="slider"
        tabindex="0"
        aria-label="Partage entre les deux époques"
        aria-orientation="horizontal"
        :aria-valuemin="pourcent(BORNES.curseur[0])"
        :aria-valuemax="pourcent(BORNES.curseur[1])"
        :aria-valuenow="pourcent(part.x)"
        :aria-valuetext="`${etiquettes[0]} sur ${pourcent(part.x)} % de la largeur`"
        :class="[POIGNEE, 'top-1/2 -mt-5 -ml-5 grid size-10 cursor-ew-resize place-items-center rounded-full bg-white text-(--encre) shadow-[0_0_0_1px_var(--filet),0_4px_14px_rgb(0_0_0/0.35)]']"
        :style="{ left: `${part.x * 100}%` }"
        v-bind="APPARITION"
        @pointerdown="saisir($event, 'curseur')"
        @pointermove="glisser"
        @pointerup="lacher"
        @pointercancel="lacher"
        @keydown="clavier($event, 'curseur')"
        @wheel="emit('molette', $event)"
      >
        <Icone :icone="ArrowHorizontalIcon" class="size-5" />
      </Motion>
      <Motion
        v-if="visible && cercle"
        key="poignee-taille"
        as="div"
        data-poignee="taille"
        role="slider"
        tabindex="0"
        aria-label="Taille du cercle"
        :aria-valuemin="pourcent(BORNES.rayon[0] * 2)"
        :aria-valuemax="pourcent(BORNES.rayon[1] * 2)"
        :aria-valuenow="pourcent(part.r * 2)"
        :aria-valuetext="`${pourcent(part.r * 2)} % de la largeur`"
        :class="[POIGNEE, '-mt-5 -ml-5 grid size-10 cursor-nwse-resize place-items-center rounded-full']"
        :style="cercle.point"
        v-bind="APPARITION"
        @pointerdown="saisir($event, 'taille')"
        @pointermove="glisser"
        @pointerup="lacher"
        @pointercancel="lacher"
        @keydown="clavier($event, 'taille')"
        @wheel="emit('molette', $event)"
      >
        <span class="size-4 rounded-full bg-white shadow-[0_0_0_1px_var(--filet),0_2px_8px_rgb(0_0_0/0.4)]" />
      </Motion>
    </AnimatePresence>
  </div>
</template>
