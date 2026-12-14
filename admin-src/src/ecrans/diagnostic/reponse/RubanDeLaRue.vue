<script setup>
import { computed, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { useElementSize, usePreferredReducedMotion } from '@vueuse/core'
import { rubanDeLaRue, TEINTES } from '../lib/coupe.js'
import { nombre } from '@/lib/nombres.js'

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
 * calcul est pur (lib/coupe.js, rubanDeLaRue). */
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
const ruban = computed(() => (width.value ? rubanDeLaRue(props.coupe, Math.floor(width.value), mesurer) : null))

const teinte = (u) => (TEINTES[u] || TEINTES.chaussee).trace
const survolee = ref(-1)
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

// Un côté d'une rue croisée : sa chaussée depuis l'axe de la rue jusqu'au-delà de la façade, la bordure de chaque coin
// tournant dans la rue croisée en quart de cercle.
function croisee(p) {
  const sg = p.cote === 'haut' ? -1 : 1, [g, d] = p.coins
  return `M ${p.x0 - g.r} ${p.axe} L ${p.x0 - g.r} ${g.bord} Q ${p.x0} ${g.bord} ${p.x0} ${g.bord + sg * g.r} L ${p.x0} ${p.fin} `
    + `L ${p.x1} ${p.fin} L ${p.x1} ${d.bord + sg * d.r} Q ${p.x1} ${d.bord} ${p.x1 + d.r} ${d.bord} L ${p.x1 + d.r} ${p.axe} Z`
}

// Une flèche peinte dans une voie, vers la droite (1) ou la gauche (-1) : une hampe et une pointe.
function fleche(f) {
  const d = f.sens, l = f.long / 2, h = f.haut
  return `M ${f.x - d * l} ${f.y} L ${f.x + d * (l - h)} ${f.y} M ${f.x + d * (l - h)} ${f.y - h} L ${f.x + d * l} ${f.y} L ${f.x + d * (l - h)} ${f.y + h} Z`
}
const note = computed(() => {
  const r = ruban.value
  if (!r) return ''
  const echelleTexte = r.exageration > 1.2 ? `ses largeurs sont dessinées ${nombre(r.exageration, 1)} fois plus grandes que ses longueurs` : 'elle est dessinée à l\'échelle'
  return [`La rue est déroulée de gauche à droite, côté gauche en haut, et ${echelleTexte}.`,
    r.hachures ? 'Ce qui est hachuré n\'est pas publié par le gestionnaire : sa largeur n\'est pas à l\'échelle.' : null].filter(Boolean).join(' ')
})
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
          <svg class="absolute inset-0 overflow-visible" :width="ruban.longueurPx" :height="ruban.hauteur" aria-hidden="true">
            <defs>
              <pattern :id="`${id}-hachures`" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" class="stroke-muted-foreground/35" stroke-width="1.5" />
              </pattern>
              <pattern :id="`${id}-zebra`" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" class="stroke-white/70 dark:stroke-zinc-300/60" stroke-width="1.5" />
              </pattern>
            </defs>

            <!-- Trottoirs (hachurés quand ils ne sont pas publiés), puis les rues croisées qui les coupent, puis la chaussée : couloir et terre-plein s'interrompent où une rue croisée la traverse. -->
            <g v-for="q in ruban.sequences" :key="`t${q.ref}`">
              <template v-for="(b, j) in q.bandes.filter((b) => !b.chaussee)" :key="j">
                <rect :x="q.x" :y="b.y" :width="q.w + 0.5" :height="b.h" :class="teinte(b.usage)" />
                <template v-if="b.usage === 'inconnu'">
                  <rect :x="q.x" :y="b.y" :width="q.w" :height="b.h" :fill="`url(#${id}-hachures)`" />
                  <rect :x="q.x + 0.5" :y="b.y + 0.5" :width="Math.max(q.w - 1, 0)" :height="Math.max(b.h - 1, 0)" class="fill-none stroke-muted-foreground/50" stroke-dasharray="3 2" />
                </template>
              </template>
            </g>
            <template v-for="c in ruban.croisees" :key="`c${c.x}`">
              <path v-for="p in c.cotes" :key="p.cote" :d="croisee(p)" :class="teinte('chaussee')" />
            </template>
            <g v-for="q in ruban.sequences" :key="`c${q.ref}`">
              <template v-for="(b, j) in q.bandes.filter((b) => b.chaussee)" :key="j">
                <rect v-for="[de, a] in b.morceaux" :key="de" :x="de" :y="b.y" :width="a - de" :height="b.h" :class="teinte(b.usage)" />
                <!-- Ce qui sépare deux chaussées a sa bordure de chaque côté. -->
                <template v-if="b.usage === 'separateur'">
                  <template v-for="[de, a] in b.morceaux" :key="`k${de}`">
                    <line v-for="y in [b.y, b.y + b.h]" :key="y" :x1="de" :x2="a" :y1="y" :y2="y" class="stroke-stone-400 dark:stroke-zinc-400" stroke-width="1" />
                  </template>
                </template>
              </template>
            </g>
            <!-- Hachures de la chaussée : hors circulation (zébras peints) et ce qui n'en est pas publié. -->
            <g v-for="q in ruban.sequences" :key="`h${q.ref}`">
              <template v-for="(b, j) in q.bandes.filter((b) => b.chaussee)" :key="j">
                <template v-if="b.usage === 'hors_circulation'">
                  <rect v-for="[de, a] in b.morceaux" :key="de" :x="de" :y="b.y" :width="a - de" :height="b.h" :fill="`url(#${id}-zebra)`" />
                </template>
                <template v-else-if="b.usage === 'inconnu'">
                  <rect :x="q.x" :y="b.y" :width="q.w" :height="b.h" :fill="`url(#${id}-hachures)`" />
                  <rect :x="q.x + 0.5" :y="b.y + 0.5" :width="Math.max(q.w - 1, 0)" :height="Math.max(b.h - 1, 0)" class="fill-none stroke-muted-foreground/50" stroke-dasharray="3 2" />
                </template>
              </template>
            </g>
            <!-- Marquages peints, interrompus aux carrefours : voies, ligne du couloir de bus, flèches de sens, mot BUS. -->
            <g v-for="q in ruban.sequences" :key="`m${q.ref}`" class="stroke-white/85 dark:stroke-zinc-300/80">
              <template v-for="(t, j) in q.traits" :key="j">
                <line v-for="[de, a] in t.morceaux" :key="de" :x1="de" :x2="a" :y1="t.y" :y2="t.y" :stroke-width="t.plein ? 1.5 : 1" :stroke-dasharray="t.plein ? null : '6 5'" />
              </template>
              <path v-for="(f, j) in q.fleches" :key="`f${j}`" :d="fleche(f)" class="fill-white/85 dark:fill-zinc-300/80" stroke-width="1.2" stroke-linejoin="round" />
              <text v-for="(m, j) in q.mots" :key="`b${j}`" :x="m.x" :y="m.y" :font-size="m.taille" text-anchor="middle" dominant-baseline="central" class="fill-white/90 stroke-none font-semibold tracking-wider dark:fill-zinc-200">BUS</text>
            </g>
            <!-- Ce qui n'est pas publié, dit dans sa chaussée hachurée. -->
            <template v-for="q in ruban.sequences" :key="`a${q.ref}`">
              <text v-for="(a, j) in q.avis" :key="j" :x="a.x" :y="a.y" font-size="11" text-anchor="middle" dominant-baseline="central" class="fill-muted-foreground">{{ a.texte }}</text>
            </template>
            <!-- Façades, bornes des séquences, cotes. -->
            <g v-for="(q, i) in ruban.sequences" :key="`f${q.ref}`">
              <line v-for="f in q.facades" :key="`${f.y}${f.de}`" :x1="f.de" :x2="f.a" :y1="f.y" :y2="f.y" class="stroke-foreground/40" stroke-width="1.5" />
              <line v-if="i" :x1="q.x" :x2="q.x" :y1="q.haut" :y2="q.bas" class="stroke-card/70" stroke-width="1" />
              <template v-for="(t, j) in q.cotes" :key="`k${j}`">
                <rect v-if="t.sur === 'chaussee'" :x="t.x - t.texte.length * 2.9 - 3" :y="t.y - 6.5" :width="t.texte.length * 5.8 + 6" height="13" rx="3" :class="teinte('chaussee')" />
                <text :x="t.x" :y="t.y" font-size="10" text-anchor="middle" dominant-baseline="central" :class="['tabular-nums', t.sur === 'chaussee' ? 'fill-white dark:fill-zinc-200' : 'fill-stone-600 dark:fill-zinc-900']">{{ t.texte }}</text>
              </template>
            </g>
            <!-- Noms : début, fin et rues croisées, reliés à leur rue. -->
            <g class="fill-muted-foreground">
              <template v-for="n in ruban.noms" :key="`${n.nom}${n.x}`">
                <line v-if="n.trait" :x1="n.x" :x2="n.x" :y1="n.trait[0]" :y2="n.trait[1]" class="stroke-muted-foreground/40" stroke-width="1" />
                <text :x="n.gauche" :y="n.y" font-size="11">{{ n.nom }}</text>
              </template>
            </g>
            <!-- Séquence survolée et séquence choisie, et leurs numéros. -->
            <rect v-if="ruban.sequences[survolee] && survolee !== choisie" :x="ruban.sequences[survolee].x" :y="ruban.sequences[survolee].haut - 3" :width="ruban.sequences[survolee].w" :height="ruban.sequences[survolee].bas - ruban.sequences[survolee].haut + 6" rx="3" class="fill-foreground/8 stroke-foreground/30" />
            <rect v-if="ruban.sequences[choisie]" :x="ruban.sequences[choisie].x - 1" :y="ruban.sequences[choisie].haut - 4" :width="ruban.sequences[choisie].w + 2" :height="ruban.sequences[choisie].bas - ruban.sequences[choisie].haut + 8" rx="4" class="fill-none stroke-foreground" stroke-width="2" />
            <template v-for="(q, i) in ruban.sequences" :key="`n${q.ref}`">
              <text v-if="i === choisie || q.w >= 18" :x="q.x + q.w / 2" :y="ruban.numeros" font-size="11" text-anchor="middle" :class="['tabular-nums', i === choisie ? 'fill-foreground font-medium' : 'fill-muted-foreground']">{{ q.numero }}</text>
            </template>
          </svg>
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
