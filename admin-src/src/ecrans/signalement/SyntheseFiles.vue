<script setup>
import { computed } from 'vue'
import { Alert02Icon, CheckmarkCircle02Icon, InboxIcon, Loading03Icon, Task01Icon } from '@hugeicons/core-free-icons'
import { NumberTicker } from '@/components/ui/number-ticker'
import Icone from '@/components/Icone.vue'
import { nombre } from '@/lib/nombres.js'
import { duree } from './apercu.js'
import { FILES } from './referentiel.js'

/* Les quatre files en grandes cartes, qui servent aussi à choisir celle qu'on
 * regarde : leur nombre (celui de la recherche en cours), et la phrase qui
 * dit ce qui presse. « À traiter » dit depuis quand le plus ancien attend,
 * en orange seulement quand il a passé le délai d'alerte : une file n'est
 * pas une alerte, un retard en est une.
 * « Clos » combien sont résolus et en combien de temps, « Tous » montre les
 * arrivées des douze derniers mois. */
const file = defineModel({ type: String, required: true })
const props = defineProps({
  comptes: { type: Object, required: true },
  chiffres: { type: Object, default: null },
  alerte: { type: Number, default: 7 },
})

const ICONES = { 'a-traiter': InboxIcon, 'en-cours': Loading03Icon, clos: CheckmarkCircle02Icon, tous: Task01Icon }

const retard = computed(() => props.chiffres?.plusAncien != null && props.chiffres.plusAncien > props.alerte)
const plusHaut = computed(() => Math.max(1, ...(props.chiffres?.mois || []).map((m) => m.nombre)))

function phrase(valeur) {
  const c = props.chiffres
  if (!c) return ''
  if (valeur === 'a-traiter') {
    if (c.plusAncien == null) return 'Aucun signalement n\'attend de réponse.'
    return `Le plus ancien attend depuis ${duree(c.plusAncien)}.`
  }
  if (valeur === 'en-cours') return 'Pris en compte ou en cours de traitement.'
  if (valeur === 'clos') {
    const resolus = c.resolus === 0 ? 'Aucun résolu' : c.resolus === 1 ? 'Un résolu' : `${nombre(c.resolus)} résolus`
    return c.delaiMedian == null ? `${resolus}.` : `${resolus}, clos en ${duree(c.delaiMedian)} en général.`
  }
  return 'Arrivées des douze derniers mois.'
}
</script>

<template>
  <div role="tablist" aria-label="Files de signalements" class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <button
      v-for="f in FILES"
      :key="f.valeur"
      type="button"
      role="tab"
      :data-tab="f.valeur"
      :aria-selected="file === f.valeur"
      :class="[
        'group relative flex min-h-36 flex-col gap-3 overflow-hidden rounded-3xl bg-card p-4 text-left shadow-sm ring-1 transition-[box-shadow,background-color] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5',
        file === f.valeur ? 'ring-2 ring-primary' : 'ring-foreground/5 hover:bg-muted/40 dark:ring-foreground/10',
      ]"
      @click="file = f.valeur"
    >
      <span class="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <span
          :class="[
            'flex size-7 items-center justify-center rounded-xl [&_svg]:size-4',
            f.valeur === 'a-traiter' && retard ? 'bg-warning/12 text-warning' : file === f.valeur ? 'bg-primary/12 text-primary' : 'bg-muted text-foreground/70',
          ]"
        ><Icone :icone="ICONES[f.valeur]" /></span>
        {{ f.libelle }}
      </span>

      <span class="font-heading text-3xl leading-none font-semibold tracking-tight sm:text-4xl">
        <NumberTicker v-if="comptes[f.valeur] != null" :value="comptes[f.valeur]" :decimal-places="0" :duration="700" class="tracking-tight" />
        <span v-else class="text-muted-foreground/40">-</span>
      </span>

      <!-- Les arrivées mois par mois, en petites barres -->
      <span v-if="f.valeur === 'tous' && chiffres" class="mt-auto flex h-8 items-end gap-[3px]" aria-hidden="true">
        <span
          v-for="m in chiffres.mois"
          :key="m.cle"
          :title="`${m.libelle} ${m.annee} : ${m.nombre}`"
          :class="['min-h-[3px] flex-1 rounded-full', m.nombre ? 'bg-primary/70' : 'bg-muted']"
          :style="{ height: `${Math.max(10, (m.nombre / plusHaut) * 100)}%` }"
        />
      </span>
      <span
        v-else-if="chiffres"
        :class="['mt-auto flex items-start gap-1.5 text-xs leading-snug text-pretty', f.valeur === 'a-traiter' && retard ? 'font-medium text-warning' : 'text-muted-foreground']"
      >
        <Icone v-if="f.valeur === 'a-traiter' && retard" :icone="Alert02Icon" class="mt-px size-3.5 shrink-0" />
        {{ phrase(f.valeur) }}
      </span>
      <span v-if="f.valeur === 'tous' && chiffres" class="sr-only">{{ phrase('tous') }}</span>
    </button>
  </div>
</template>
