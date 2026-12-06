<script setup>
import Icone from '@/components/Icone.vue'
// Adapté d'Inspira UI, Compare (MIT). Deux images du même cadrage, séparées
// par un trait que l'on déplace : à la souris, il suit le pointeur ; au doigt,
// on le fait glisser sans empêcher la page de défiler ; au clavier, les flèches
// le déplacent. L'original anime le trait en boucle : ici, il ne fait qu'un
// aller-retour la première fois que l'image est à l'écran, pour montrer qu'il
// se déplace, puis il ne bouge plus qu'à la main. La comparaison remplit son
// parent, qui doit être positionné et avoir sa taille.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowLeftRightIcon } from '@hugeicons/core-free-icons'
import { useApparition } from '@/composables/useApparition.js'

const props = defineProps({
  // { src, alt, libelle, largeur, hauteur } : l'image de gauche, puis celle de droite
  avant: { type: Object, required: true },
  apres: { type: Object, required: true },
  // Faux tant que l'image est cachée (une capture parmi d'autres qui se relaient)
  actif: { type: Boolean, default: true },
})

const position = ref(50)
const racine = ref(null)
const glisse = ref(false)
const touche = ref(false)

function placer(clientX) {
  const r = racine.value.getBoundingClientRect()
  position.value = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))
}

function bouger(e) {
  if (e.pointerType !== 'mouse' && !glisse.value) return
  touche.value = true
  placer(e.clientX)
}
function saisir(e) {
  if (e.pointerType === 'mouse') return
  touche.value = true
  glisse.value = true
  placer(e.clientX)
}
function lacher() { glisse.value = false }

const PAS = { ArrowLeft: -5, ArrowRight: 5, PageDown: -20, PageUp: 20 }
function clavier(e) {
  let cible
  if (e.key in PAS) cible = position.value + PAS[e.key]
  else if (e.key === 'Home') cible = 0
  else if (e.key === 'End') cible = 100
  else return
  e.preventDefault()
  touche.value = true
  position.value = Math.min(100, Math.max(0, cible))
}

// L'aller-retour d'invitation : une fois, quand l'image est vraiment montrée,
// jamais au prérendu ni pour qui a coupé les animations, et pas si le visiteur
// a déjà pris le trait en main.
const anime = useApparition()
const visible = ref(false)
let invite = false
let image = 0
function inviter() {
  if (invite || touche.value || !anime.value || !visible.value || !props.actif) return
  invite = true
  const debut = performance.now()
  const duree = 1800
  const pas = (t) => {
    if (touche.value) return
    const p = Math.min(1, (t - debut) / duree)
    position.value = 50 - 18 * Math.sin(p * Math.PI * 2) * (1 - p * 0.35)
    if (p < 1) image = requestAnimationFrame(pas)
    else position.value = 50
  }
  image = requestAnimationFrame(pas)
}
watch(() => props.actif, inviter)

let observateur
onMounted(() => {
  observateur = new IntersectionObserver(([e]) => {
    visible.value = e.isIntersecting
    if (e.isIntersecting) setTimeout(inviter, 500)
  }, { threshold: 0.6 })
  observateur.observe(racine.value)
})
onBeforeUnmount(() => {
  observateur?.disconnect()
  cancelAnimationFrame(image)
})
</script>

<template>
  <div
    ref="racine" class="comparaison absolute inset-0 select-none overflow-hidden"
    @pointermove="bouger" @pointerdown="saisir" @pointerup="lacher" @pointercancel="lacher"
  >
    <img
      :src="apres.src" :alt="apres.alt" :width="apres.largeur" :height="apres.hauteur"
      loading="lazy" decoding="async" draggable="false"
      class="absolute inset-0 h-full w-full object-cover object-top"
    />
    <img
      :src="avant.src" :alt="avant.alt" :width="avant.largeur" :height="avant.hauteur"
      loading="lazy" decoding="async" draggable="false"
      class="absolute inset-0 h-full w-full object-cover object-top"
      :style="{ clipPath: `inset(0 ${100 - position}% 0 0)` }"
    />

    <!-- Le trait, et sa poignée qui dit ce qu'il sépare : elle suit le trait
         sans jamais sortir du cadre -->
    <div class="pointer-events-none absolute inset-y-0 w-px bg-white" :style="{ left: `${position}%` }" aria-hidden="true" />
    <div
      role="slider" tabindex="0"
      :aria-label="`Comparer ${avant.libelle} et ${apres.libelle}`"
      aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(position)"
      :aria-valuetext="`${Math.round(position)} % de l'image ${avant.libelle}`"
      class="absolute top-1/2 flex h-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center gap-1.5 rounded-full bg-white px-3 text-mention font-medium tabular-nums text-ink shadow-flottant focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ink/40"
      :style="{ left: `clamp(3.75rem, ${position}%, calc(100% - 3.75rem))` }"
      @keydown="clavier"
    >
      {{ avant.libelle }}
      <Icone :icone="ArrowLeftRightIcon" class="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      {{ apres.libelle }}
    </div>
  </div>
</template>

<style scoped>
/* Au doigt, un geste horizontal déplace le trait, un geste vertical fait
   défiler la page comme ailleurs. */
.comparaison { touch-action: pan-y; }
</style>
