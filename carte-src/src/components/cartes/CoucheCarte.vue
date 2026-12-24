<script setup>
import { ArrowLeft01Icon, Share08Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { onBeforeUnmount, ref } from 'vue'
import { urlCarte } from '@catalogue'
import Icone from '@/components/Icone.vue'
import { deLaCommune } from '@admin/texte.js'
import { Button } from '@/components/ui/button'
import { useSansAnimation } from '@/composables/ecran.js'
import PanneauEmporter from './PanneauEmporter.vue'

/* Une carte ouverte sur le stand, en couche par-dessus l'accueil, jamais à sa
 * place : changer de page ferait sortir la tablette du plein écran. Une barre
 * pour en sortir ou l'emporter, la carte en dessous.
 *
 * La carte tourne dans un cadre de même origine : rien ne doit en sortir. Les
 * liens vers d'autres sites y sont neutralisés, et une bulle explique près du
 * doigt pourquoi ; les nouveaux onglets sont ramenés dans le cadre. Partager
 * n'ouvre pas la feuille de partage de la tablette, qui mène à ses
 * applications : la bulle renvoie à « Emporter cette carte ». Fermée, la
 * couche disparaît avec son cadre : la carte rend sa mémoire (WebGL compris). */
const props = defineProps({
  ville: { type: Object, required: true },
  emporter: { type: Boolean, default: false },
  // Dans le salon, sa barre porte le retour, le titre et l'emport
  salon: { type: Boolean, default: false },
})
const emit = defineEmits(['fermer', 'update:emporter', 'cadre'])
const sansAnimation = useSansAnimation()

const cadre = ref()
const bulle = ref(null)
let minuteurBulle = 0

const AILLEURS = 'Les autres sites ne s’ouvrent pas sur cet écran. Emportez la carte sur votre téléphone pour suivre ce lien.'
const PARTAGE = 'Le partage ne s’ouvre pas sur cet écran. Touchez « Emporter cette carte » pour retrouver la carte sur votre téléphone.'

/* La bulle se pose près du doigt (en dessous, ou au-dessus quand la place
 * manque) et s'efface d'elle-même après six secondes */
function expliquer(texte, x, y) {
  clearTimeout(minuteurBulle)
  const L = window.innerWidth
  const H = window.innerHeight
  const px = Number.isFinite(x) ? Math.min(Math.max(x, 0.22 * L), 0.78 * L) : L / 2
  let py = Number.isFinite(y) ? y + 18 : H * 0.72
  if (py > H * 0.78) py = Math.max(24, (Number.isFinite(y) ? y : H * 0.72) - 120)
  bulle.value = { texte, position: { left: `${Math.round(px)}px`, top: `${Math.round(py)}px` } }
  minuteurBulle = setTimeout(() => { bulle.value = null }, 6000)
}
onBeforeUnmount(() => clearTimeout(minuteurBulle))

function surChargement() {
  let doc
  try {
    doc = cadre.value?.contentDocument
  } catch {
    return
  }
  if (!doc || doc.URL === 'about:blank') return
  emit('cadre', doc)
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
    if (cible.origin !== window.location.origin) {
      e.preventDefault()
      e.stopPropagation()
      // Le doigt est dans le cadre : ses coordonnées se lisent dans la page
      const r = cadre.value.getBoundingClientRect()
      expliquer(AILLEURS, r.left + e.clientX, r.top + e.clientY)
      return
    }
    if (a.target === '_blank') a.target = '_self'
  }, true)
  try {
    cadre.value.contentWindow.open = (url) => {
      try {
        const u = new URL(String(url || ''), doc.baseURI)
        if (u.origin === window.location.origin) cadre.value.contentWindow.location.href = u.href
        else expliquer(AILLEURS)
      } catch { /* adresse illisible : ignorée */ }
      return null
    }
    // Rien n'est parti : la carte ne dit pas « Adresse copiée »
    Object.defineProperty(cadre.value.contentWindow.navigator, 'share', {
      configurable: true,
      value: () => {
        expliquer(PARTAGE)
        return Promise.reject(new DOMException('Partage neutralisé sur le stand', 'AbortError'))
      },
    })
  } catch { /* fenêtre inaccessible */ }
}
</script>

<template>
  <div class="fixed inset-0 z-40 flex flex-col bg-background">
    <div v-if="!salon" class="flex shrink-0 items-center gap-3 border-b px-3 py-2.5 sm:px-4">
      <Button variant="outline" size="lg" class="h-12 rounded-full px-5 text-base" @click="emit('fermer')">
        <Icone :icone="ArrowLeft01Icon" class="size-5" />
        Revenir à l’accueil
      </Button>
      <p class="flex min-w-0 flex-1 items-center justify-center gap-3 text-lg font-semibold tracking-tight">
        <span v-if="ville.logo" class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-black/5">
          <img :src="ville.logo" alt="" class="size-full object-contain">
        </span>
        <span class="truncate">{{ ville.nom }}</span>
      </p>
      <Button size="lg" class="h-12 rounded-full px-5 text-base" :aria-pressed="emporter" @click="emit('update:emporter', !emporter)">
        <Icone :icone="Share08Icon" class="size-5" />
        Emporter cette carte
      </Button>
    </div>
    <div class="relative min-h-0 flex-1">
      <iframe
        ref="cadre"
        class="size-full border-0"
        :src="urlCarte(ville.slug)"
        :title="`La carte ${deLaCommune(ville.nom).join('')}`"
        allow="geolocation"
        @load="surChargement"
      />
      <PanneauEmporter v-if="emporter" :ville="ville" :salon="salon" @fermer="emit('update:emporter', false)" />
    </div>

    <AnimatePresence>
      <Motion
        v-if="bulle"
        as="p"
        role="status"
        class="verre pointer-events-none fixed z-50 w-max max-w-[min(26rem,86vw)] -translate-x-1/2 rounded-2xl px-4 py-3 text-base leading-snug"
        :style="bulle.position"
        :initial="sansAnimation ? false : { opacity: 0, y: 8, scale: 0.96 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="sansAnimation ? undefined : { opacity: 0, scale: 0.96 }"
      >
        {{ bulle.texte }}
      </Motion>
    </AnimatePresence>
  </div>
</template>
