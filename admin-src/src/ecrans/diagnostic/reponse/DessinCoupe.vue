<script setup>
import { computed } from 'vue'
import { DESSIN_COUPE as D, descriptionDeLaCoupe, lectureDeLaCoupe, legendeDeLaCoupe, marquagesDeLaBande, mesureDeLaCoupe, metres, TEINTES } from '../lib/coupe.js'

/* Le dessin d'une coupe, à l'échelle : façade, trottoir,
 * chaussée et ses usages, trottoir, façade, de gauche à droite dans le sens
 * où la rue est lue ; une rue à plusieurs chaussées les a toutes, avec ce
 * qui les sépare. Les trottoirs et les séparateurs sont un cran plus haut
 * que la chaussée, les voies circulées séparées par leurs marquages. Chaque bande a sa largeur
 * sous elle, ou dans la légende quand elle est trop étroite pour la porter ;
 * un trottoir sous 1,40 m est signalé, un trottoir de 0 m n'est pas dessiné
 * (une note le dit). Ce que le gestionnaire ne publie pas (un trottoir, la
 * chaussée ou ce qui n'est pas mesuré d'elle) a sa case en pointillé, et le
 * total n'est plus que celui de ce qui est mesuré. Les largeurs sont celles du gestionnaire de
 * voirie (lib/coupe.js). */
const props = defineProps({
  coupe: { type: Object, required: true }, // { titre, bandes, largeur_m, non_mesure?, source, vitesse_kmh? }
})

const c = computed(() => lectureDeLaCoupe(props.coupe))
// Ce que la coupe écrit autour de son dessin (lib/coupe.js) est aussi ce qu'en garde un document.
const legende = computed(() => legendeDeLaCoupe(c.value))
const fond = (b) => (TEINTES[b.usage] || TEINTES.chaussee).fond
const marquages = (b) => marquagesDeLaBande(b).map((part) => `${100 * part}%`)
const px = (v) => `${v}px`
</script>

<template>
  <div v-if="c" class="flex flex-col gap-3" role="img" :aria-label="descriptionDeLaCoupe(c)" data-dessin-coupe>
    <p class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <span class="text-sm font-medium">{{ c.titre }}</span>
      <span class="text-xs text-muted-foreground tabular-nums">{{ mesureDeLaCoupe(c) }}</span>
    </p>

    <div aria-hidden="true" class="flex flex-col gap-1">
      <div class="flex items-end">
        <span class="shrink-0 rounded-t-sm bg-foreground/30" :style="{ width: px(D.facade), height: px(D.hauteurFacade) }" />
        <span v-if="c.inconnu.gauche" class="flex shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground" :style="{ width: px(D.caseTrottoir), height: px(D.releve) }">?</span>
        <template v-for="(b, i) in c.bandes" :key="i">
          <span v-if="i === c.avantChaussee" class="flex shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground" :style="{ width: px(D.caseChaussee), height: px(D.chaussee) }">?</span>
          <div v-if="b.largeur_m > 0" class="relative min-w-0" :style="{ flexGrow: b.largeur_m, flexBasis: 0 }">
            <span class="mb-1 block h-4 truncate px-0.5 text-center text-[11px] leading-4 text-muted-foreground">{{ b.nomme ? b.court : '' }}</span>
            <span :class="['relative block', fond(b), b.etroit && 'ring-2 ring-inset ring-warning']" :style="{ height: px(b.releve ? D.releve : D.chaussee) }">
              <span v-for="x in marquages(b)" :key="x" class="absolute inset-y-1.5 w-0.5 -translate-x-1/2 bg-white/85 dark:bg-zinc-300/80" :style="{ left: x }" />
            </span>
          </div>
        </template>
        <span v-if="c.avantChaussee === c.bandes.length" class="flex shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground" :style="{ width: px(D.caseChaussee), height: px(D.chaussee) }">?</span>
        <span v-if="c.inconnu.droite" class="flex shrink-0 items-center justify-center border border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground" :style="{ width: px(D.caseTrottoir), height: px(D.releve) }">?</span>
        <span class="shrink-0 rounded-t-sm bg-foreground/30" :style="{ width: px(D.facade), height: px(D.hauteurFacade) }" />
      </div>
      <div class="flex" :style="{ paddingLeft: px(D.facade + (c.inconnu.gauche ? D.caseTrottoir : 0)), paddingRight: px(D.facade + (c.inconnu.droite ? D.caseTrottoir : 0)) }">
        <template v-for="(b, i) in c.bandes" :key="i">
          <span v-if="i === c.avantChaussee" class="shrink-0 border-x border-foreground/15" :style="{ width: px(D.caseChaussee) }" />
          <span v-if="b.largeur_m > 0" :class="['min-w-0 truncate border-x border-foreground/15 px-0.5 text-center text-xs tabular-nums', b.etroit ? 'font-medium text-warning' : 'text-muted-foreground']" :style="{ flexGrow: b.largeur_m, flexBasis: 0 }">{{ b.cotee ? metres(b.largeur_m) : '' }}</span>
        </template>
        <span v-if="c.avantChaussee === c.bandes.length" class="shrink-0 border-x border-foreground/15" :style="{ width: px(D.caseChaussee) }" />
      </div>
    </div>

    <ul v-if="legende.length" class="flex flex-col gap-0.5 text-xs text-muted-foreground">
      <li v-for="(l, i) in legende" :key="i" :class="l.etroit && 'text-warning'">{{ l.texte }}</li>
    </ul>
    <p v-for="(n, i) in c.notes" :key="i" class="text-xs text-muted-foreground">{{ n }}</p>
  </div>
</template>
