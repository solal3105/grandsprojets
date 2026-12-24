<script setup>
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { useResizeObserver } from '@vueuse/core'
import { ref } from 'vue'
import Icone from '@/components/Icone.vue'

/* Les filtres d'une liste en pastilles qui passent à la ligne : « Tout », puis
 * chaque catégorie avec son icône et sa couleur. Plusieurs se combinent ; la
 * pastille choisie passe à l'encre, comme tout ce qui agit, et au contraste
 * élevé, qui efface les fonds, à la couleur de sélection du système, posée telle
 * quelle (sans quoi le navigateur peint sous le texte un fond de page qui l'efface).
 * Au-delà de deux lignes, les suivantes se déplient à la demande, pour que la liste
 * reste en vue. */
defineProps({
  options: { type: Array, required: true }, // [{ cle, nom, icone?, couleur? , nombre? }]
  libelle: { type: String, required: true },
})
const actives = defineModel({ type: Array, default: () => [] })

function basculer(cle) {
  actives.value = actives.value.includes(cle) ? actives.value.filter((c) => c !== cle) : [...actives.value, cle]
}

const groupe = ref()
const deplie = ref(false)
const deborde = ref(false)
useResizeObserver(groupe, () => {
  const el = groupe.value
  if (el && !deplie.value) deborde.value = el.scrollHeight > el.clientHeight + 1
})

const PUCE = 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:scale-[0.97]'
const ACTIVE = 'border-foreground bg-foreground text-background forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]'
const INACTIVE = 'border-foreground/10 bg-background/50 text-foreground/80 hover:border-foreground/20 hover:text-foreground dark:bg-white/5'
</script>

<template>
  <div>
    <!-- Deux lignes de pastilles (2 × 2rem et l'écart) tant que la suite n'est pas dépliée -->
    <div
      ref="groupe"
      role="group"
      :aria-label="libelle"
      class="-m-1 flex flex-wrap gap-1.5 overflow-hidden p-1"
      :class="!deplie && 'max-h-[calc(4.375rem+0.5rem)]'"
    >
      <button type="button" :class="[PUCE, !actives.length ? ACTIVE : INACTIVE]" :aria-pressed="!actives.length" @click="actives = []">
        Tout
      </button>
      <button
        v-for="o in options"
        :key="o.cle"
        type="button"
        :class="[PUCE, actives.includes(o.cle) ? ACTIVE : INACTIVE]"
        :aria-pressed="actives.includes(o.cle)"
        @click="basculer(o.cle)"
      >
        <i v-if="o.icone" :class="[o.icone, 'text-[0.75rem]']" :style="{ color: actives.includes(o.cle) ? undefined : o.couleur }" aria-hidden="true" />
        <span v-else-if="o.couleur" class="size-2 rounded-full" :style="{ backgroundColor: o.couleur }" aria-hidden="true" />
        {{ o.nom }}
        <span v-if="o.nombre != null" class="tabular-nums opacity-75">{{ o.nombre }}</span>
      </button>
    </div>
    <button
      v-if="deborde"
      type="button"
      class="mt-2 inline-flex items-center gap-1 rounded-full text-[0.8125rem] font-medium text-foreground/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      :aria-expanded="deplie"
      @click="deplie = !deplie"
    >
      {{ deplie ? 'Moins de catégories' : `Les ${options.length} catégories` }}
      <Icone :icone="ArrowDown01Icon" class="size-4 transition-transform duration-300 ease-sortie" :class="deplie && 'rotate-180'" />
    </button>
  </div>
</template>
