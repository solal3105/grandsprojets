<script setup>
import { computed, inject, ref, useId } from 'vue'
import { useElementSize } from '@vueuse/core'
import { VIOLET } from '../lib/carte.js'
import { BANDE, chiffresDuProfil, jalonA, noteDuProfil, phraseDuJalon, sensDuProfil } from '../lib/profil-en-long.js'
import { svgDuProfil } from '../lib/dessins.js'
import { nombre } from '@/lib/nombres.js'

/* Le profil en long d'une voie sous une réponse : l'altitude du terrain le
 * long de la voie, ses tronçons de pente sur une bande (plus l'encre est
 * dense, plus la pente est forte, et chaque tronçon assez large écrit sa
 * valeur), les rues croisées au-dessus. Un passage sur un pont ou dans un
 * tunnel est hachuré et sans tracé : le terrain lu n'y est pas la voie. Un
 * creux ou une bosse douteux du modèle est en pointillé. Survoler ou toucher
 * le profil dit le point et le montre sur la carte. Le dessin est celui des
 * documents (lib/dessins.js, svgDuProfil), aux couleurs de la page. */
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
const dessin = computed(() => svgDuProfil(props.profil, { largeur: largeur.value, hauteur: hauteur.value, page: true, id: `${id}-` }))
const geo = computed(() => dessin.value.geo)
const chiffres = computed(() => chiffresDuProfil(props.profil))
// Le sens de lecture et la note sous le dessin sont ceux du document (lib/profil-en-long.js).
const sens = computed(() => sensDuProfil(props.profil))
const note = computed(() => noteDuProfil(props.profil, geo.value))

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

    <div ref="cadre" class="relative w-full touch-pan-y select-none" @pointermove="pointer" @pointerdown="pointer" @pointerleave="quitter">
      <div class="[&>svg]:block [&>svg]:max-w-full" v-html="dessin.image.svg" />
      <!-- Le point survolé, sur le dessin. -->
      <svg v-if="repere" class="pointer-events-none absolute inset-0 size-full" :viewBox="`0 0 ${dessin.image.largeur} ${dessin.image.hauteur}`" aria-hidden="true" data-repere>
        <line :x1="repere.x" :x2="repere.x" :y1="geo.cadre.y0" :y2="geo.cadre.y1 + 5 + BANDE" class="stroke-foreground/50" stroke-width="1" />
        <circle v-if="repere.y != null" :cx="repere.x" :cy="repere.y" r="4.5" class="stroke-card" stroke-width="2" :fill="VIOLET" />
      </svg>
    </div>
    <p class="text-xs leading-relaxed text-pretty text-muted-foreground">{{ note }}</p>
  </figure>
</template>

