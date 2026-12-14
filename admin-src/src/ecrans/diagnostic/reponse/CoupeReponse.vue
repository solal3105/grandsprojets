<script setup>
import { computed } from 'vue'
import { lectureDeLaCoupe, metres, TROTTOIR_ACCESSIBLE_M } from '../lib/coupe.js'
import { nombre } from '@/lib/nombres.js'

/* La coupe d'une rue sous une réponse, à l'échelle : façade, trottoir,
 * chaussée et ses usages, trottoir, façade, de gauche à droite dans le sens
 * où la rue est lue. Les trottoirs sont un cran plus haut que la chaussée, les
 * voies circulées séparées par leurs marquages. Chaque bande a sa largeur
 * sous elle, ou dans la légende quand elle est trop étroite pour la porter ;
 * un trottoir sous 1,40 m est signalé. Les largeurs sont celles du
 * gestionnaire de voirie (lib/coupe.js). */
const props = defineProps({
  coupe: { type: Object, required: true }, // { titre, bandes, largeur_m, non_mesure?, source, vitesse_kmh? }
})

const c = computed(() => lectureDeLaCoupe(props.coupe))
const legende = computed(() => c.value.bandes.filter((b) => b.legende))
const decrite = computed(() => `${c.value.titre} en coupe : ${c.value.bandes.map((b) => `${b.intitule} ${metres(b.largeur_m)}`).join(', ')}.`)
const fond = (b) => (b.trottoir ? 'bg-muted-foreground/25' : b.usage === 'hors_circulation' ? 'bg-foreground/45' : b.usage === 'bus' ? 'bg-foreground/65' : 'bg-foreground/85')
// Les marquages entre les voies : une voie de plus, un trait de plus.
const marquages = (b) => (b.usage === 'voies' || b.usage === 'chaussee' ? Array.from({ length: Math.max(0, b.voies - 1) }, (_, k) => `${(100 * (k + 1)) / b.voies}%`) : [])
</script>

<template>
  <figure v-if="c" class="flex flex-col gap-3 rounded-3xl bg-card px-4 py-3.5 ring-1 ring-foreground/8" :aria-label="decrite" data-coupe>
    <figcaption class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <span class="text-sm font-medium">{{ c.titre }}</span>
      <span class="text-xs text-muted-foreground tabular-nums">{{ metres(c.total_m) }} au total<template v-if="c.vitesse">, {{ nombre(c.vitesse) }} km/h</template></span>
    </figcaption>

    <div aria-hidden="true" class="flex flex-col gap-1">
      <div class="flex items-end">
        <span class="h-14 w-1 shrink-0 rounded-t-sm bg-foreground/30" />
        <span v-if="c.inconnu.gauche" class="flex h-7 w-6 shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground">?</span>
        <div v-for="(b, i) in c.bandes" :key="i" class="relative min-w-0" :style="{ flexGrow: b.largeur_m, flexBasis: 0 }">
          <span class="mb-1 block h-4 truncate px-0.5 text-center text-[11px] leading-4 text-muted-foreground">{{ b.nomme ? b.court : '' }}</span>
          <span :class="['relative block', b.trottoir ? 'h-7' : 'h-5', fond(b), b.etroit && 'ring-2 ring-inset ring-warning']">
            <span v-for="x in marquages(b)" :key="x" class="absolute inset-y-1.5 w-0.5 -translate-x-1/2 bg-background/80" :style="{ left: x }" />
          </span>
        </div>
        <span v-if="c.inconnu.droite" class="flex h-7 w-6 shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground">?</span>
        <span class="h-14 w-1 shrink-0 rounded-t-sm bg-foreground/30" />
      </div>
      <div :class="['flex', c.inconnu.gauche ? 'pl-7' : 'pl-1', c.inconnu.droite ? 'pr-7' : 'pr-1']">
        <span v-for="(b, i) in c.bandes" :key="i" :class="['min-w-0 truncate border-x border-foreground/15 px-0.5 text-center text-xs tabular-nums', b.etroit ? 'font-medium text-warning' : 'text-muted-foreground']" :style="{ flexGrow: b.largeur_m, flexBasis: 0 }">{{ b.cotee ? metres(b.largeur_m) : '' }}</span>
      </div>
    </div>

    <ul v-if="legende.length" class="flex flex-col gap-0.5 text-xs text-muted-foreground">
      <li v-for="(b, i) in legende" :key="i" :class="b.etroit && 'text-warning'">
        {{ b.intitule }} : {{ metres(b.largeur_m) }}<template v-if="b.etroit">, sous les {{ metres(TROTTOIR_ACCESSIBLE_M) }} où passe un fauteuil roulant (mobilier compris)</template>
      </li>
    </ul>
    <p v-for="(n, i) in c.notes" :key="i" class="text-xs text-muted-foreground">{{ n }}</p>
    <p v-if="c.source" class="text-xs text-muted-foreground">Largeurs mesurées par {{ c.source }}.</p>
  </figure>
</template>
