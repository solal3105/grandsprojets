<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { BorderBeam } from '@/components/ui/border-beam'
import { NumberTicker } from '@/components/ui/number-ticker'
import { TextGenerateEffect } from '@/components/ui/text-generate-effect'
import { useSansAnimation } from '@/composables/ecran.js'
import IconeRecit from './IconeRecit.vue'
import MainDeCartes from './MainDeCartes.vue'

/* L'établi du bas : le plateau (la seule voix de l'écran), la rangée des
 * projets repérés, et les compteurs du recensement. Un faisceau de lumière en
 * fait le tour tant que la machine travaille. Sa hauteur ne change qu'avec la
 * rangée, qui s'ouvre à la première carte et se referme à la dernière : le
 * plateau garde la place de ses deux lignes, le texte ne fait pas respirer
 * l'établi à chaque phrase, et une phrase courte s'y tient au milieu, à la
 * hauteur des compteurs, sans laisser de vide dessous. */
const props = defineProps({
  plateau: { type: Object, default: null },
  cartes: { type: Array, required: true },
  vols: { type: Array, required: true },
  compteurs: { type: Object, required: true },
  couleur: { type: String, default: '' },
  travaille: { type: Boolean, default: true },
})
const sansAnimation = useSansAnimation()

const COMPTEURS = [
  { cle: 'sources', libelle: 'sources lues' },
  { cle: 'reperes', libelle: 'projets repérés' },
  { cle: 'places', libelle: 'sur la carte' },
  { cle: 'illustres', libelle: 'illustrés' },
]
const teinte = computed(() => props.couleur || 'var(--mod-carte)')
// La rangée ne coupe ses cartes que le temps de s'ouvrir ou de se refermer : posée, leurs ombres et leur chute débordent
const rangeePosee = ref(false)
</script>

<template>
  <section class="verre relative mx-auto w-full max-w-5xl rounded-[1.75rem] px-4 pt-4 pb-3 sm:px-5" aria-label="Le recensement en direct">
    <BorderBeam v-if="travaille && !sansAnimation" :size="260" :duration="9" :border-width="1.5" :color-from="teinte" color-to="transparent" />

    <div class="flex items-center gap-4">
      <!-- Le plateau : une information à la fois -->
      <div class="flex min-h-[4.5rem] min-w-0 flex-1 items-center sm:min-h-20" aria-live="polite">
        <AnimatePresence mode="wait">
          <Motion
            v-if="plateau"
            :key="plateau.cle"
            as="div"
            class="flex min-w-0 flex-1 items-start gap-3"
            :initial="sansAnimation ? false : { opacity: 0, y: 10, filter: 'blur(6px)' }"
            :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
            :exit="sansAnimation ? undefined : { opacity: 0, y: -10, filter: 'blur(6px)' }"
            :transition="{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
          >
            <span
              class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl p-2"
              :class="plateau.preuve ? 'bg-primary text-primary-foreground' : 'bg-foreground/6'"
            >
              <IconeRecit :nom="plateau.icone" :image="plateau.image" />
            </span>
            <span class="min-w-0 flex-1 pt-0.5">
              <TextGenerateEffect
                v-if="plateau.preuve && !sansAnimation"
                :words="`« ${plateau.texte} »`"
                :duration="0.5"
                class="line-clamp-2 text-base font-medium tracking-normal sm:text-lg"
              />
              <span v-else class="line-clamp-2 text-base font-medium sm:text-lg" :class="plateau.preuve && 'italic'">
                {{ plateau.preuve ? `« ${plateau.texte} »` : plateau.texte }}
              </span>
              <span v-if="plateau.meta" class="mt-0.5 block truncate text-sm text-muted-foreground">{{ plateau.meta }}</span>
            </span>
          </Motion>
        </AnimatePresence>
      </div>

      <!-- Les compteurs -->
      <dl class="hidden shrink-0 grid-cols-4 gap-5 lg:grid">
        <div v-for="c in COMPTEURS" :key="c.cle" class="flex flex-col-reverse text-right">
          <dt class="mt-1 text-xs text-muted-foreground">{{ c.libelle }}</dt>
          <dd class="text-2xl leading-none font-semibold tracking-tight tabular-nums">
            <NumberTicker :value="compteurs[c.cle]" :decimal-places="0" :duration="700" class="tracking-tight" />
          </dd>
        </div>
      </dl>
    </div>

    <!-- La rangée ne prend sa place qu'avec des cartes : vide, elle ne serait qu'un trou -->
    <AnimatePresence>
      <Motion
        v-if="cartes.length || vols.length"
        key="rangee"
        as="div"
        :class="rangeePosee ? 'overflow-visible' : 'overflow-hidden'"
        :initial="sansAnimation ? false : { height: 0, opacity: 0 }"
        :animate="{ height: 'auto', opacity: 1 }"
        :exit="sansAnimation ? undefined : { height: 0, opacity: 0 }"
        :transition="{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }"
        @animation-start="rangeePosee = false"
        @animation-complete="rangeePosee = true"
      >
        <MainDeCartes :cartes="cartes" :vols="vols" class="mt-3" />
      </Motion>
    </AnimatePresence>

    <dl class="mt-3 grid grid-cols-4 gap-2 border-t pt-2.5 lg:hidden">
      <div v-for="c in COMPTEURS" :key="c.cle" class="flex flex-col-reverse text-center">
        <dt class="mt-1 truncate text-[11px] text-muted-foreground">{{ c.libelle }}</dt>
        <dd class="text-lg leading-none font-semibold tabular-nums">
          <NumberTicker :value="compteurs[c.cle]" :decimal-places="0" :duration="700" class="tracking-wider" />
        </dd>
      </div>
    </dl>
  </section>
</template>
