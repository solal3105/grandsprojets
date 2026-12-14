<script setup>
import { computed, inject, ref, useId } from 'vue'
import { useElementSize } from '@vueuse/core'
import { VIOLET } from '../lib/carte.js'
import { chiffresDuProfil, geometrieDuProfil, jalonA, legendeDuProfil, phraseDuJalon } from '../lib/profil-en-long.js'
import { nombre } from '@/lib/nombres.js'

/* Le profil en long d'une voie sous une réponse : l'altitude du terrain le
 * long de la voie, ses tronçons de pente sur une bande (plus l'encre est
 * dense, plus la pente est forte, et chaque tronçon assez large écrit sa
 * valeur), les rues croisées au-dessus. Un passage sur un pont ou dans un
 * tunnel est hachuré et sans tracé : le terrain lu n'y est pas la voie. Un
 * creux ou une bosse douteux du modèle est en pointillé. Survoler ou toucher
 * le profil dit le point et le montre sur la carte. */
const props = defineProps({
  profil: { type: Object, required: true }, // { titre, de, vers, longueur_m, points, troncons, croisements, chiffres, source }
  echange: { type: Object, default: null },
})
const renvois = inject('renvois', {})
const id = useId()

const cadre = ref(null)
const { width } = useElementSize(cadre)
const largeur = computed(() => Math.max(280, Math.round(width.value || 640)))
const hauteur = computed(() => (largeur.value < 480 ? 170 : 200))
const geo = computed(() => geometrieDuProfil(props.profil, { largeur: largeur.value, hauteur: hauteur.value }))
const chiffres = computed(() => chiffresDuProfil(props.profil))
const legende = computed(() => legendeDuProfil(props.profil))
const sens = computed(() => (props.profil.de || props.profil.vers ? `De ${props.profil.de || 'son extrémité'} vers ${props.profil.vers || 'son autre extrémité'}` : ''))
// La bande des pentes, les distances : sous le cadre du profil.
const BANDE = 22
const bas = computed(() => geo.value.cadre.y1)

// Le jalon survolé ou touché : sa phrase sous le titre, son repère sur le profil et sur la carte.
const jalon = ref(null)
function pointer(ev) {
  const g = geo.value, boite = ev.currentTarget.getBoundingClientRect()
  const px = ((ev.clientX - boite.left) / boite.width) * largeur.value
  const s = ((px - g.cadre.x0) / (g.cadre.x1 - g.cadre.x0)) * g.total
  jalon.value = jalonA(props.profil, Math.max(0, Math.min(g.total, s)))
  if (jalon.value && props.echange) renvois.pointer?.(props.echange, [jalon.value.lon, jalon.value.lat])
}
function quitter() { jalon.value = null; renvois.pointer?.(props.echange, null) }
const repere = computed(() => (jalon.value ? { x: geo.value.x(jalon.value.s), y: jalon.value.z != null && !jalon.value.troncon?.non_mesure ? geo.value.y(jalon.value.z) : null } : null))
</script>

<template>
  <figure class="@container flex flex-col gap-3 rounded-3xl bg-card px-4 py-3.5 ring-1 ring-foreground/8" data-profil-en-long>
    <figcaption class="flex flex-col gap-0.5">
      <span class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span class="text-sm font-medium">Profil en long : {{ profil.titre }}</span>
        <span class="text-xs text-muted-foreground tabular-nums">{{ nombre(profil.longueur_m) }} m</span>
      </span>
      <span class="min-h-8 text-xs leading-4 text-pretty text-muted-foreground" aria-live="polite" data-lecture>{{ jalon ? phraseDuJalon(jalon) : sens }}</span>
    </figcaption>

    <dl v-if="chiffres.length" class="grid grid-cols-2 gap-x-4 gap-y-2 @sm:grid-cols-3 @2xl:grid-cols-5">
      <div v-for="c in chiffres" :key="c.libelle" class="flex flex-col">
        <dt class="text-xs text-muted-foreground">{{ c.libelle }}</dt>
        <dd class="text-sm font-medium tabular-nums">{{ c.valeur }}</dd>
      </div>
    </dl>

    <div ref="cadre" class="w-full">
      <svg :viewBox="`0 0 ${largeur} ${hauteur + BANDE + 22}`" :width="largeur" :height="hauteur + BANDE + 22" class="block max-w-full touch-pan-y select-none" role="img" :aria-label="`Profil en long de ${profil.titre} : altitude du terrain le long de la voie, sur ${nombre(profil.longueur_m)} m`" @pointermove="pointer" @pointerdown="pointer" @pointerleave="quitter">
        <defs>
          <pattern :id="`${id}-hachures`" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" class="stroke-muted-foreground/45" stroke-width="1.5" />
          </pattern>
        </defs>
        <!-- Altitudes : lignes fines et leur valeur à gauche. -->
        <g v-for="a in geo.altitudes" :key="a.texte">
          <line :x1="geo.cadre.x0" :x2="geo.cadre.x1" :y1="a.y" :y2="a.y" class="stroke-foreground/8" stroke-width="1" />
          <text :x="geo.cadre.x0 - 6" :y="a.y" font-size="11" text-anchor="end" dominant-baseline="central" class="fill-muted-foreground tabular-nums">{{ a.texte }}</text>
        </g>
        <!-- Rues croisées : un repère pour chacune, un nom quand il tient. -->
        <g v-for="(c, i) in geo.croisements" :key="`c${i}`">
          <line :x1="c.x" :x2="c.x" :y1="c.texte ? geo.cadre.y0 - 10 : geo.cadre.y0 - 4" :y2="c.texte ? bas : geo.cadre.y0" :class="c.texte ? 'stroke-foreground/15' : 'stroke-muted-foreground/35'" stroke-width="1" :stroke-dasharray="c.texte ? '2 3' : null"><title>{{ c.complet }}</title></line>
          <text v-if="c.texte" :x="c.tx" :y="geo.cadre.y0 - 16" font-size="11" text-anchor="middle" class="fill-muted-foreground"><title>{{ c.complet }}</title>{{ c.texte }}</text>
        </g>
        <!-- Le terrain : son aire, son tracé plein là où il est mesuré, pointillé là où il est douteux. -->
        <path v-for="(d, i) in geo.aires" :key="`a${i}`" :d="d" class="fill-foreground/6" />
        <path v-for="(d, i) in geo.lignes.sol" :key="`s${i}`" :d="d" class="fill-none stroke-foreground" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" />
        <path v-for="(d, i) in geo.lignes.douteux" :key="`d${i}`" :d="d" class="fill-none stroke-muted-foreground" stroke-width="1.5" stroke-dasharray="2 3" stroke-linecap="round" />
        <!-- Ponts, tunnels et bouts sans altitude : hachurés sur toute la hauteur, sans tracé. -->
        <template v-for="t in geo.bande" :key="`h${t.numero}`">
          <rect v-if="!['sol', 'douteux'].includes(t.etat)" :x="t.x" :y="geo.cadre.y0" :width="t.w" :height="bas - geo.cadre.y0" :fill="`url(#${id}-hachures)`" />
        </template>
        <line :x1="geo.cadre.x0" :x2="geo.cadre.x1" :y1="bas" :y2="bas" class="stroke-foreground/25" stroke-width="1" />
        <!-- La bande des pentes : un tronçon par case, l'encre plus dense quand la pente est plus forte. -->
        <g v-for="t in geo.bande" :key="`b${t.numero}`" :data-troncon="t.numero" :data-etat="t.etat">
          <rect v-if="t.etat === 'sol'" :x="t.x + 0.5" :y="bas + 5" :width="Math.max(t.w - 1, 0.5)" :height="BANDE" rx="3" class="fill-foreground" :fill-opacity="t.ton" />
          <template v-else>
            <rect v-if="t.etat !== 'douteux'" :x="t.x + 0.5" :y="bas + 5" :width="Math.max(t.w - 1, 0.5)" :height="BANDE" rx="3" :fill="`url(#${id}-hachures)`" />
            <rect :x="t.x + 1" :y="bas + 5.5" :width="Math.max(t.w - 2, 0.5)" :height="BANDE - 1" rx="3" class="fill-none stroke-muted-foreground/60" stroke-dasharray="2 3" />
          </template>
          <text v-if="t.texte" :x="t.x + t.w / 2" :y="bas + 5 + BANDE / 2 + 0.5" font-size="11" text-anchor="middle" dominant-baseline="central" :class="['tabular-nums', t.fonce ? 'fill-background font-medium' : t.etat === 'sol' ? 'fill-foreground' : 'fill-muted-foreground']">{{ t.texte }}</text>
        </g>
        <!-- Distances depuis le début de la voie. -->
        <text v-for="d in geo.distances" :key="d.texte" :x="d.x" :y="bas + BANDE + 18" font-size="11" :text-anchor="d.x <= geo.cadre.x0 + 1 ? 'start' : 'middle'" class="fill-muted-foreground tabular-nums">{{ d.texte }}</text>
        <!-- Le point survolé. -->
        <g v-if="repere" data-repere>
          <line :x1="repere.x" :x2="repere.x" :y1="geo.cadre.y0" :y2="bas + 5 + BANDE" class="stroke-foreground/50" stroke-width="1" />
          <circle v-if="repere.y != null" :cx="repere.x" :cy="repere.y" r="4.5" class="stroke-card" stroke-width="2" :fill="VIOLET" />
        </g>
      </svg>
    </div>

    <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted-foreground" data-legende>
      <span>Pente du tronçon</span>
      <span v-for="c in legende.classes" :key="c.libelle" class="inline-flex items-center gap-1.5"><span class="h-2.5 w-4 rounded-sm bg-foreground" :style="{ opacity: c.ton }" />{{ c.libelle }}</span>
      <span v-if="legende.douteux" class="inline-flex items-center gap-1.5"><span class="h-2.5 w-4 rounded-sm border border-dashed border-muted-foreground/70" />douteuse</span>
      <span v-if="legende.nonMesure" class="inline-flex items-center gap-1.5"><span class="hachures h-2.5 w-4 rounded-sm" />non mesurée</span>
    </div>
    <p class="text-xs leading-relaxed text-pretty text-muted-foreground">
      Altitudes du terrain lues tous les {{ nombre(profil.pas_m || 10) }} m le long du tracé de la voie. Source : {{ profil.source || 'IGN, RGE ALTI' }}. Ce modèle décrit le sol, pas la chaussée : un pont, un tunnel ou une trémie n'y sont pas mesurés.<template v-if="legende.douteux"> Une pente douteuse tient à un creux ou à une bosse de quelques dizaines de mètres dans le modèle : elle se vérifie sur place.</template><template v-if="geo.exageration > 1"> Hauteurs exagérées {{ geo.exageration }} fois.</template>
    </p>
  </figure>
</template>

<style scoped>
.hachures { background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--muted-foreground) 55%, transparent) 0 1.5px, transparent 1.5px 5px); }
</style>
