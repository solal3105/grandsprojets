<script setup>
import { computed, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { useElementSize, usePreferredReducedMotion } from '@vueuse/core'
import { noteDuRuban } from '../lib/coupe.js'
import { svgDuRuban } from '../lib/dessins.js'

/* La rue entière vue de haut, déroulée de gauche à droite, côté gauche en
 * haut : trottoirs, chaussées (contre-allées et site propre compris) et ce
 * qui les sépare, voies et leurs marquages, flèches de sens,
 * couloir de bus, chaussée hors circulation, façades, et les rues qui la
 * croisent, dessinées en travers à la largeur de leur chaussée, du côté où
 * elles partent, et nommées au-dessus. Ce que le gestionnaire
 * ne publie pas est hachuré. Quand la rue est plus longue que la vue, le ruban
 * défile et la bande du dessus montre toute la rue et la part qu'on regarde :
 * on s'y déplace en la touchant ou en la glissant. Chaque séquence est un
 * bouton : la choisir ouvre sa coupe, la survoler la montre sur la carte. Le
 * dessin est celui des documents (lib/dessins.js, svgDuRuban), aux couleurs de
 * la page. */
const props = defineProps({
  coupe: { type: Object, required: true }, // { titre, sequences: [{ ref, numero, du, au, longueur_m, coupe }] }
  choisie: { type: Number, default: 0 },
})
const emit = defineEmits(['choisir', 'survoler'])

const id = useId()
const cadre = useTemplateRef('cadre')
const defilement = useTemplateRef('defilement')
const { width } = useElementSize(cadre)
const mouvement = usePreferredReducedMotion()
// La largeur d'un nom dans la police de la page, pour ne poser que les noms qui tiennent sans se chevaucher.
let pinceau = null
const mesurer = (texte) => {
  if (!pinceau) {
    pinceau = document.createElement('canvas').getContext('2d')
    pinceau.font = `11px ${getComputedStyle(cadre.value).fontFamily}`
  }
  return pinceau.measureText(texte).width
}
const survolee = ref(-1)
const trace = computed(() => (width.value ? svgDuRuban(props.coupe, { largeur: Math.floor(width.value), mesurer, choisie: props.choisie, survolee: survolee.value, defiler: true, page: true, id: `${id}-` }) : null))
const ruban = computed(() => trace.value?.ruban)
function survoler(i) {
  survolee.value = i
  emit('survoler', i >= 0 ? ruban.value.sequences[i].ref : null)
}

// Ce que montre le ruban quand il défile : sa part visible, lue au défilement, pour la bande du dessus et les fondus.
const vue = ref({ gauche: 0, largeur: 0 })
const lire = () => { const el = defilement.value; if (el) vue.value = { gauche: el.scrollLeft, largeur: el.clientWidth } }
const fondu = computed(() => {
  const r = ruban.value
  if (!r?.defile) return null
  const debut = vue.value.gauche > 2, fin = vue.value.gauche + vue.value.largeur < r.longueurPx - 2
  const masque = `linear-gradient(to right, ${debut ? 'transparent' : 'black'}, black 24px, black calc(100% - 24px), ${fin ? 'transparent' : 'black'})`
  return { maskImage: masque, WebkitMaskImage: masque }
})
function amener(i, doux = true) {
  const el = defilement.value, q = ruban.value?.sequences[i]
  if (!el || !q || !ruban.value.defile) return
  if (q.x >= el.scrollLeft && q.x + q.w <= el.scrollLeft + el.clientWidth) return
  // Une séquence plus longue que la vue s'ouvre sur son début, les autres au milieu de la vue.
  const gauche = q.w > el.clientWidth - 48 ? q.x - 24 : q.x + q.w / 2 - el.clientWidth / 2
  el.scrollTo({ left: Math.max(0, gauche), behavior: doux && mouvement.value !== 'reduce' ? 'smooth' : 'auto' })
}
watch(() => props.choisie, (i) => amener(i))
watch(ruban, (r, avant) => { if (r && !avant) requestAnimationFrame(() => { amener(props.choisie, false); lire() }) })
onMounted(lire)

// La bande du dessus : toute la rue à l'échelle de la vue ; la toucher ou la glisser y amène le ruban.
const echelle = computed(() => (ruban.value ? width.value / ruban.value.longueurPx : 1))
let glisse = false
function viser(ev) {
  const el = defilement.value
  if (!el) return
  const x = ev.clientX - ev.currentTarget.getBoundingClientRect().left
  el.scrollLeft = x / echelle.value - el.clientWidth / 2
}
function appuyer(ev) { glisse = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); viser(ev) }
function glisser(ev) { if (glisse) viser(ev) }
function lacher() { glisse = false }

// La note sous le ruban est celle du document (lib/coupe.js).
const note = computed(() => noteDuRuban(ruban.value))
</script>

<template>
  <div ref="cadre" class="flex flex-col gap-2" data-plan-rue>
    <template v-if="ruban">
      <!-- Toute la rue et la part qu'on regarde, quand le ruban défile. -->
      <svg
        v-if="ruban.defile" :width="width" height="16" class="cursor-pointer touch-none select-none" role="presentation" data-apercu-rue
        @pointerdown="appuyer" @pointermove="glisser" @pointerup="lacher" @pointercancel="lacher"
      >
        <template v-for="(q, i) in ruban.sequences" :key="q.ref">
          <rect v-if="q.mesuree" :x="q.x * echelle" y="6" :width="Math.max(q.w * echelle - 1, 1)" height="4" rx="1" :class="i === choisie ? 'fill-foreground' : 'fill-zinc-400 dark:fill-zinc-600'" />
          <line v-else :x1="q.x * echelle" :x2="(q.x + q.w) * echelle" y1="8" y2="8" class="stroke-muted-foreground/60" stroke-width="1.5" stroke-dasharray="2 2" />
        </template>
        <rect :x="vue.gauche * echelle + 0.75" y="0.75" :width="Math.max(vue.largeur * echelle - 1.5, 4)" height="14.5" rx="4" class="fill-foreground/5 stroke-foreground/50" stroke-width="1.5" />
      </svg>

      <div ref="defilement" class="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" :style="fondu" @scroll.passive="lire">
        <div class="relative" :style="{ width: `${ruban.longueurPx}px`, height: `${ruban.hauteur}px` }">
          <div class="absolute inset-0 [&>svg]:overflow-visible" aria-hidden="true" v-html="trace.images[0].svg" />
          <div class="absolute inset-0" role="group" :aria-label="`Séquences de ${coupe.titre}`" data-frise>
            <button
              v-for="(q, i) in ruban.sequences" :key="q.ref" type="button"
              class="absolute rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              :style="{ left: `${q.x}px`, width: `${Math.max(q.w, 4)}px`, top: `${q.haut - 4}px`, height: `${q.bas - q.haut + 8}px` }"
              :aria-pressed="i === choisie" :aria-label="q.mesuree ? q.intitule : `${q.intitule}, pas de largeur mesurée`" :title="q.intitule"
              @click="emit('choisir', i)" @mouseenter="survoler(i)" @mouseleave="survoler(-1)" @focus="survoler(i)" @blur="survoler(-1)"
            />
          </div>
        </div>
      </div>
      <p class="text-xs leading-snug text-pretty text-muted-foreground">{{ note }}</p>
    </template>
  </div>
</template>
