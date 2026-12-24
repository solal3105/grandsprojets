<script setup>
import { useElementSize, useWindowSize } from '@vueuse/core'
import { computed, ref, watch } from 'vue'

/* Le panneau du téléphone : un tiroir posé sur la carte, à trois hauteurs.
 * Replié, il montre les modules et le titre de la vue ; à mi-hauteur, la
 * liste ; déplié, tout l'écran sous la barre de l'espace. On le tire par sa
 * poignée ou son en-tête ; un geste vif l'emporte sur la distance. La hauteur
 * visible est rendue à la page, qui garde le centre de la carte au-dessus
 * (jusqu'à mi-hauteur). */
const niveau = defineModel('niveau', { type: String, default: 'milieu' })
const emit = defineEmits(['hauteur', 'serre'])

const { height } = useWindowSize()
const HAUT_LIBRE = 72 // la barre de l'espace reste visible au-dessus
const BAS = 158 // replié : les modules et le titre de la vue
/* Une fenêtre plus basse que la barre de l'espace et le tiroir replié (le zoom du
 * navigateur à 400 % ne laisse que 180 px) n'a plus la place de poser le tiroir sur
 * la carte : il ne s'y lirait qu'une bande. Le panneau passe alors sous la carte,
 * en entier, dans la page qui défile (EcranCarte), sans poignée ni crans. Un
 * téléphone, même couché, garde son tiroir. */
const serre = computed(() => height.value - HAUT_LIBRE < BAS)
watch(serre, (s) => emit('serre', s), { immediate: true })
/* À mi-hauteur, le tiroir prend près de la moitié de l'écran, et sous son
 * en-tête, au moins la place du haut d'une étape et de son bouton : dans un
 * écran court (le cadre d'un site, un téléphone couché), il monte d'autant. */
const CONTENU_MIN = 160

const entete = ref()
const { height: hauteurEntete } = useElementSize(entete, undefined, { box: 'border-box' })
const hauteurs = computed(() => {
  const haut = height.value - HAUT_LIBRE
  return {
    bas: BAS,
    milieu: Math.min(haut, Math.max(Math.round(height.value * 0.46), hauteurEntete.value + CONTENU_MIN)),
    haut,
  }
})
// La liste prend la hauteur du cran atteint : elle ne se recalcule pas à chaque pixel du geste
const hauteurListe = computed(() => Math.max(0, hauteurs.value[niveau.value] - hauteurEntete.value))

const tire = ref(null) // décalage pendant un geste, en pixels
const visible = computed(() => {
  const base = hauteurs.value[niveau.value]
  return tire.value == null ? base : Math.min(hauteurs.value.haut, Math.max(96, base - tire.value))
})
/* Déplié, le tiroir couvre la carte : elle garde la place de mi-hauteur. Son
 * centre ne bouge pas quand on l'agrandit, et le logo de Mapbox reste sous le
 * tiroir au lieu de monter sur la barre de l'espace. */
watch(() => (serre.value ? 0 : Math.min(hauteurs.value[niveau.value], hauteurs.value.milieu)), (h) => emit('hauteur', h), { immediate: true })

let depart = null
function poser(e) {
  if (serre.value || e.button > 0) return
  depart = { y: e.clientY, t: performance.now(), dernier: e.clientY, tDernier: performance.now(), bouge: false }
  e.currentTarget.setPointerCapture(e.pointerId)
}
function bouger(e) {
  if (!depart) return
  const dy = e.clientY - depart.y
  if (!depart.bouge && Math.abs(dy) < 6) return
  depart.bouge = true
  depart.vitesse = (e.clientY - depart.dernier) / Math.max(1, performance.now() - depart.tDernier)
  depart.dernier = e.clientY
  depart.tDernier = performance.now()
  tire.value = dy
}
function lacher() {
  if (!depart) return
  const { bouge, vitesse = 0 } = depart
  depart = null
  if (!bouge) { tire.value = null; return }
  const h = visible.value
  const ordre = ['bas', 'milieu', 'haut']
  let cible
  if (Math.abs(vitesse) > 0.5) {
    // Un geste vif monte ou descend d'un cran depuis la hauteur de départ
    const i = ordre.indexOf(niveau.value) + (vitesse < 0 ? 1 : -1)
    cible = ordre[Math.min(2, Math.max(0, i))]
  } else {
    cible = ordre.reduce((a, b) => (Math.abs(hauteurs.value[b] - h) < Math.abs(hauteurs.value[a] - h) ? b : a))
  }
  niveau.value = cible
  tire.value = null
}
function basculer() {
  niveau.value = niveau.value === 'haut' ? 'milieu' : 'haut'
}
</script>

<template>
  <section
    class="verre z-20 flex flex-col rounded-t-[28px] pb-[env(safe-area-inset-bottom)] print:static print:h-auto! print:transform-none!"
    :class="serre ? 'relative shrink-0' : ['fixed inset-x-0 bottom-0', tire == null && 'transition-[transform] duration-500 ease-sortie']"
    :style="serre ? {} : { height: `${hauteurs.haut}px`, transform: `translateY(${hauteurs.haut - visible}px)` }"
    aria-label="Panneau de la carte"
  >
    <div
      ref="entete"
      class="shrink-0 touch-none px-4 pt-2 pb-3 select-none"
      @pointerdown="poser"
      @pointermove="bouger"
      @pointerup="lacher"
      @pointercancel="lacher"
    >
      <button
        v-if="!serre"
        type="button"
        class="mx-auto mb-2 block h-5 w-16 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground print:hidden"
        :aria-label="niveau === 'haut' ? 'Réduire le panneau' : 'Agrandir le panneau'"
        @click="basculer"
      >
        <span class="mx-auto block h-1.5 w-10 rounded-full bg-foreground/20" />
      </button>
      <slot name="entete" />
    </div>
    <!-- Sur le papier, le tiroir s'ouvre en entier : sa liste ne s'arrête plus à la hauteur d'un cran -->
    <div class="print:h-auto! print:overflow-visible" :class="!serre && 'min-h-0 overflow-hidden'" :style="serre ? {} : { height: `${hauteurListe}px` }">
      <slot />
    </div>
  </section>
</template>
