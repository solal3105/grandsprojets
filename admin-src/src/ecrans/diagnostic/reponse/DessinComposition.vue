<script setup>
import { computed } from 'vue'
import { DESSIN_COUPE as D, TEINTES } from '../lib/coupe.js'
import { descriptionDuSchema, lectureDuSchema } from '../lib/composition.js'

/* La coupe sans échelle d'une séquence que personne ne mesure : ce qui
 * occupe la rue de gauche à droite d'après OpenStreetMap, chaque bande à une
 * place de dessin fixe selon ce qu'elle est, jamais à une largeur. Un trottoir
 * que personne n'a saisi a sa case en pointillé ; la note sous le dessin dit
 * qu'il n'est pas à l'échelle (lib/composition.js). */
const props = defineProps({
  schema: { type: Object, required: true }, // { titre, bandes, non_renseigne, aucun, vitesse_kmh? }
})

const s = computed(() => lectureDuSchema(props.schema))
const fond = (b) => (TEINTES[b.usage] || TEINTES.voies).fond
// Les traits entre les voies d'une chaussée : une voie de plus, un trait de plus.
const marquages = (b) => (b.usage === 'voies' ? Array.from({ length: Math.max(0, b.voies - 1) }, (_, k) => `${(100 * (k + 1)) / b.voies}%`) : [])
const px = (v) => `${v}px`
</script>

<template>
  <div v-if="s" class="flex flex-col gap-3" role="img" :aria-label="descriptionDuSchema(s)" data-dessin-composition>
    <p class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <span class="text-sm font-medium">{{ s.titre }}</span>
      <span class="text-xs text-muted-foreground">Sans échelle{{ s.vitesse ? `, ${s.vitesse} km/h` : '' }}</span>
    </p>

    <div aria-hidden="true" class="flex items-end">
      <span class="shrink-0 rounded-t-sm bg-foreground/30" :style="{ width: px(D.facade), height: px(D.hauteurFacade) }" />
      <div v-for="(b, i) in s.bandes" :key="i" class="relative min-w-0" :style="{ flexGrow: b.poids, flexBasis: 0 }">
        <span class="mb-1 block h-4 truncate px-0.5 text-center text-[11px] leading-4 text-muted-foreground">{{ b.court }}</span>
        <span v-if="b.inconnu" class="block border border-dashed border-muted-foreground/50" :style="{ height: px(D.releve) }" />
        <span v-else :class="['relative block', fond(b)]" :style="{ height: px(b.releve ? D.releve : D.chaussee) }">
          <span v-for="x in marquages(b)" :key="x" class="absolute inset-y-1.5 w-0.5 -translate-x-1/2 bg-white/85 dark:bg-zinc-300/80" :style="{ left: x }" />
        </span>
      </div>
      <span class="shrink-0 rounded-t-sm bg-foreground/30" :style="{ width: px(D.facade), height: px(D.hauteurFacade) }" />
    </div>

    <ul class="flex flex-col gap-0.5 text-xs text-muted-foreground">
      <li v-for="(b, i) in s.bandes" :key="i">{{ b.intitule }}</li>
    </ul>
    <p v-for="(n, i) in s.notes" :key="i" class="text-xs text-muted-foreground">{{ n }}</p>
  </div>
</template>
