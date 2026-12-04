<script setup>
import { useElementSize } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'

/* La main de cartes des projets repérés. Elle est FENÊTRÉE : seules les
 * douze plus récentes se voient, la plus neuve à gauche, le reste se replie
 * dans un « +X » à droite. Elle s'étale tant qu'il y a de la place, puis se
 * resserre en recouvrement comme une main de jeu. Une carte localisée vole
 * jusqu'à son point sur la carte ; une carte jetée tombe et s'efface. */
const props = defineProps({
  cartes: { type: Array, required: true },
  vols: { type: Array, required: true },
})

const zone = ref()
const { width } = useElementSize(zone)
const sansAnimation = useSansAnimation()
const VISIBLES = 12
const ressort = { type: 'spring', stiffness: 260, damping: 26 }

const largeurCarte = computed(() => (width.value < 520 ? 150 : 196))
const caches = computed(() => Math.max(0, props.cartes.length - VISIBLES))
const visibles = computed(() => props.cartes.slice(caches.value).reverse())
const places = computed(() => {
  const m = visibles.value.length
  const L = (width.value || 800) - (caches.value ? 72 : 0)
  const w = largeurCarte.value
  const pas = m > 1 ? Math.min(w + 12, (L - w) / (m - 1)) : 0
  const depart = Math.max(0, (L - (w + pas * (m - 1))) / 2)
  return visibles.value.map((_, i) => depart + i * pas)
})
const enVol = (cle) => props.vols.some((v) => v.cle === cle)

const favicon = (domaine) => (domaine ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domaine)}&sz=64` : '')
</script>

<template>
  <div ref="zone" class="relative h-[4.5rem] sm:h-20" aria-label="Projets repérés" role="list">
    <AnimatePresence>
      <Motion
        v-for="(c, i) in visibles"
        :key="c.cle"
        as="article"
        role="listitem"
        :data-carte="c.cle"
        class="absolute top-0 left-0 flex h-full items-start gap-2.5 rounded-2xl border bg-card p-3 text-card-foreground shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)]"
        :style="{ width: `${largeurCarte}px`, zIndex: visibles.length - i }"
        :title="c.titre"
        :initial="sansAnimation ? false : { x: places[i], y: -150, rotate: -9, opacity: 0, scale: 0.9 }"
        :animate="{ x: places[i], y: 0, rotate: 0, opacity: 1, scale: 1 }"
        :exit="enVol(c.cle) || sansAnimation ? { opacity: 0, transition: { duration: 0 } } : { y: 70, rotate: 14, opacity: 0, scale: 0.7, transition: { duration: 0.45 } }"
        :transition="ressort"
      >
        <img v-if="c.domaine" :src="favicon(c.domaine)" alt="" class="mt-0.5 size-4 shrink-0 rounded-sm" @error="($event.target).remove()">
        <span class="line-clamp-2 text-[0.8125rem] leading-snug font-medium">{{ c.titre }}</span>
      </Motion>
    </AnimatePresence>
    <span
      v-if="caches"
      class="absolute top-1/2 right-0 flex h-10 min-w-14 -translate-y-1/2 items-center justify-center rounded-full bg-foreground/8 px-3 text-sm font-semibold tabular-nums"
    >+{{ caches }}</span>

    <!-- Les cartes en vol vers leur point, hors de l'établi (son flou fixerait leur repère) -->
    <Teleport to="body">
      <Motion
        v-for="v in vols"
        :key="v.numero"
        as="div"
        aria-hidden="true"
        class="pointer-events-none fixed z-50 flex items-start gap-2.5 rounded-2xl border bg-card p-3 text-card-foreground shadow-xl"
        :style="{ left: `${v.de.left}px`, top: `${v.de.top}px`, width: `${v.de.width}px`, height: `${v.de.height}px` }"
        :initial="{ x: 0, y: 0, scale: 1, opacity: 1 }"
        :animate="{ x: v.vers.x - v.de.left - v.de.width / 2, y: v.vers.y - v.de.top - v.de.height / 2, scale: 0.12, opacity: 0.2, rotate: 8 }"
        :transition="{ duration: 0.85, ease: [0.5, 0, 0.3, 1] }"
      >
        <span class="line-clamp-2 text-[0.8125rem] leading-snug font-medium">{{ v.titre }}</span>
      </Motion>
    </Teleport>
  </div>
</template>
