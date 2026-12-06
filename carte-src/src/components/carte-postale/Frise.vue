<script setup>
import { Motion } from 'motion-v'
import { computed, nextTick, ref, watch } from 'vue'

/* La frise des époques, de gauche à droite comme l'axe du temps, sur un fil
 * qui les relie : une liste de boutons ne raconterait rien. Le repère de
 * l'époque choisie glisse d'une année à l'autre, et le fil s'allume jusqu'à
 * lui. Une époque que l'IGN ne couvre pas à cet endroit reste là, pâlie : on
 * peut encore la choisir, la page dit pourquoi elle est vide. Sur un écran
 * étroit, la frise défile et garde l'époque choisie en vue.
 *
 * Quand la carte compare deux époques, la frise change celle d'une partie ;
 * l'époque de l'autre (`autre`) garde un repère creux, et le fil s'allume
 * entre les deux : le temps qui les sépare. */
const props = defineProps({
  epoques: { type: Array, required: true },
  vides: { type: Array, default: () => [] },
  autre: { type: String, default: null },
  sansAnimation: { type: Boolean, default: false },
})
const choisie = defineModel({ type: String, default: null })

const rang = (id) => props.epoques.findIndex((e) => e.id === id)
// Le fil allumé : du début à l'époque choisie, ou d'une époque comparée à l'autre
const allume = computed(() => {
  const a = rang(choisie.value)
  const b = props.autre ? rang(props.autre) : 0
  return [Math.min(a, b), Math.max(a, b)]
})
const RESSORT = { type: 'spring', bounce: 0.2, duration: 0.6 }
const FIL = 'absolute top-1/2 h-px transition-colors duration-500'

const piste = ref()
watch(choisie, async (id) => {
  await nextTick()
  piste.value?.querySelector(`[data-epoque="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: props.sansAnimation ? 'auto' : 'smooth' })
})
</script>

<template>
  <div ref="piste" class="defilement-x -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <div role="group" aria-label="Époque du fond de carte" class="flex min-w-[38rem]">
      <button
        v-for="(e, n) in epoques"
        :key="e.id"
        type="button"
        :data-epoque="e.id"
        :aria-pressed="choisie === e.id"
        :aria-label="`${e.annee || 'Aujourd\'hui'}, ${e.titre}${e.annee ? `, ${e.periode}` : ''}${e.id === autre ? ', époque de l\'autre partie' : ''}${vides.includes(e.id) ? ', sans image ici' : ''}`"
        class="group relative flex min-w-0 flex-1 flex-col items-center gap-3 rounded-2xl pt-2.5 pb-2.5 outline-none transition-[color,opacity] duration-300 focus-visible:ring-3 focus-visible:ring-ring/40"
        :class="[choisie === e.id || autre === e.id ? 'text-foreground' : 'text-foreground/55 hover:text-foreground', vides.includes(e.id) && 'opacity-40']"
        @click="choisie = e.id"
      >
        <Motion
          v-if="choisie === e.id"
          layout-id="frise-epoque"
          class="absolute inset-0 rounded-2xl bg-foreground/[0.08]"
          :transition="sansAnimation ? { duration: 0 } : RESSORT"
        />
        <span class="relative px-1 text-[0.9375rem] font-semibold tracking-tight tabular-nums">{{ e.annee || 'Auj.' }}</span>
        <!-- Le fil passe par le point de chaque époque ; il s'allume jusqu'à celle choisie,
             ou entre les deux époques comparées -->
        <span class="relative flex h-3 w-full items-center justify-center" aria-hidden="true">
          <span v-if="n > 0" :class="[FIL, 'right-1/2 left-0', allume[0] < n && n <= allume[1] ? 'bg-foreground/70' : 'bg-foreground/15']" />
          <span v-if="n < epoques.length - 1" :class="[FIL, 'right-0 left-1/2', allume[0] <= n && n < allume[1] ? 'bg-foreground/70' : 'bg-foreground/15']" />
          <span class="relative size-1.5 rounded-full transition-colors" :class="allume[0] <= n && n <= allume[1] ? 'bg-foreground/80' : 'bg-foreground/35 group-hover:bg-foreground/70'" />
          <Motion
            v-if="choisie === e.id"
            layout-id="frise-repere"
            class="absolute size-3 rounded-full bg-foreground ring-4 ring-foreground/15"
            :transition="sansAnimation ? { duration: 0 } : RESSORT"
          />
          <Motion
            v-if="autre === e.id"
            layout-id="frise-autre"
            class="absolute size-3 rounded-full bg-background ring-2 ring-foreground/80"
            :transition="sansAnimation ? { duration: 0 } : RESSORT"
          />
        </span>
        <span class="relative max-w-full truncate px-1 text-xs text-muted-foreground">{{ e.court }}</span>
      </button>
    </div>
  </div>
</template>
