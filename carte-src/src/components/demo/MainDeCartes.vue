<script setup>
import { useElementSize } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { pluriel } from '@admin/nombres.js'

/* Les projets repérés, en rangée : les plus récents, le plus neuf à gauche,
 * chacun lisible en entier. La rangée n'en recouvre jamais un : elle en
 * montre autant que sa largeur en tient, et les plus anciens se rangent dans
 * « et N autres » au bout. Une carte localisée vole jusqu'à son point sur la
 * carte ; un doublon jeté à la vérification tombe et s'efface. */
const props = defineProps({
  cartes: { type: Array, required: true },
  vols: { type: Array, required: true },
})

const zone = ref()
const { width } = useElementSize(zone)
const sansAnimation = useSansAnimation()
const ECART = 8
// En dessous, un titre ne tient plus en deux lignes lisibles
const LARGEUR_MIN = 150
// La place de « et N autres », réservée sur une rangée assez large pour la porter
const RESTE = 116
const ressort = { type: 'spring', stiffness: 320, damping: 32 }

const L = computed(() => width.value || 800)
const avecReste = computed(() => L.value >= 560)
const parRangee = computed(() => Math.max(1, Math.floor((L.value - (avecReste.value ? RESTE : 0) + ECART) / (LARGEUR_MIN + ECART))))
const largeur = computed(() => (L.value - (avecReste.value ? RESTE : 0) - (parRangee.value - 1) * ECART) / parRangee.value)
const visibles = computed(() => props.cartes.slice(-parRangee.value).reverse())
// Une carte plus récente passe devant : celle que la rangée pousse dehors file sous sa voisine
const rangs = computed(() => new Map(props.cartes.map((c, k) => [c.cle, k + 1])))
const caches = computed(() => props.cartes.length - visibles.value.length)
const x = (i) => i * (largeur.value + ECART)

// Une carte qui vient d'être repérée tombe à sa place ; une plus ancienne, que des départs rendent visible, revient du bout de la rangée
const entree = (c, i) => {
  if (sansAnimation.value) return false
  return i === 0 && Date.now() - c.arrivee < 1200
    ? { x: x(0), y: -40, rotate: -5, opacity: 0, scale: 0.9, filter: 'blur(6px)' }
    : { x: x(i) + 40, y: 0, rotate: 0, opacity: 0, scale: 0.96, filter: 'blur(0px)' }
}
// Une carte envolée laisse la place à son double en vol ; une carte jetée tombe ; la plus ancienne file au bout de la rangée
const sortie = (c, i) => {
  if (sansAnimation.value || c.sort === 'envolee') return { opacity: 0, transition: { duration: 0 } }
  if (c.sort === 'jetee') return { y: 64, rotate: 12, opacity: 0, scale: 0.8, transition: { duration: 0.45 } }
  return { x: x(i) + 40, opacity: 0, scale: 0.94, transition: { duration: 0.3 } }
}

const favicon = (domaine) => (domaine ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domaine)}&sz=64` : '')
</script>

<template>
  <div ref="zone" class="relative h-[5.25rem]">
    <div role="list" aria-label="Projets repérés">
      <AnimatePresence>
        <Motion
          v-for="(c, i) in visibles"
          :key="c.cle"
          as="article"
          role="listitem"
          :data-carte="c.cle"
          class="absolute top-0 left-0 flex h-full flex-col justify-between rounded-2xl border bg-card p-3 text-card-foreground shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)]"
          :style="{ width: `${largeur}px`, zIndex: rangs.get(c.cle) }"
          :title="c.titre"
          :initial="entree(c, i)"
          :animate="{ x: x(i), y: 0, rotate: 0, opacity: c.sort === 'envolee' ? 0 : 1, scale: 1, filter: 'blur(0px)' }"
          :exit="sortie(c, i)"
          :transition="c.sort === 'envolee' ? { duration: 0 } : ressort"
        >
          <span class="line-clamp-2 text-[0.8125rem] leading-snug font-medium">{{ c.titre }}</span>
          <span v-if="c.domaine" class="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <img :src="favicon(c.domaine)" alt="" class="size-3.5 shrink-0 rounded-sm" @error="($event.target).remove()">
            <span class="truncate">{{ c.domaine }}</span>
          </span>
        </Motion>
      </AnimatePresence>
    </div>
    <p
      v-if="avecReste && caches"
      class="absolute top-1/2 right-0 flex h-10 -translate-y-1/2 items-center rounded-full bg-foreground/6 px-3.5 text-sm font-medium whitespace-nowrap text-muted-foreground tabular-nums"
      :style="{ width: `${RESTE - ECART}px` }"
    >
      et {{ pluriel(caches, 'autre', 'autres') }}
    </p>

    <!-- Les cartes en vol vers leur point, hors de l'établi (son flou fixerait leur repère) -->
    <Teleport to="body">
      <Motion
        v-for="v in vols"
        :key="v.numero"
        as="div"
        aria-hidden="true"
        data-vol
        class="pointer-events-none fixed z-50 flex flex-col justify-between rounded-2xl border bg-card p-3 text-card-foreground shadow-xl"
        :style="{ left: `${v.de.left}px`, top: `${v.de.top}px`, width: `${v.de.width}px`, height: `${v.de.height}px` }"
        :initial="{ x: 0, y: 0, scale: 1, opacity: 1 }"
        :animate="{ x: v.vers.x - v.de.left - v.de.width / 2, y: v.vers.y - v.de.top - v.de.height / 2, scale: 0.12, opacity: 0.2, rotate: 8 }"
        :transition="{ duration: 0.85, ease: [0.5, 0, 0.3, 1] }"
      >
        <span class="line-clamp-2 text-[0.8125rem] leading-snug font-medium">{{ v.titre }}</span>
        <span v-if="v.domaine" class="truncate text-xs text-muted-foreground">{{ v.domaine }}</span>
      </Motion>
    </Teleport>
  </div>
</template>
