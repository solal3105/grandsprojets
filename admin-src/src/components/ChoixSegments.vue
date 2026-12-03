<script setup>
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { cn } from '@/lib/utils.js'
import Icone from './Icone.vue'

/* Un choix parmi quelques options, à l'allure des onglets du preset (une
 * pastille qui glisse sur fond gris) : un filtre de liste, un rôle, une
 * famille d'icônes. C'est un groupe de boutons à bascule, pas des onglets :
 * il ne change pas de page. Chaque option peut porter une icône Hugeicons, un
 * nombre (`compte`) et des attributs (`attrs`). `aLaLigne` fait passer les
 * options à la ligne plutôt que de cacher les dernières hors de vue. */
const modele = defineModel({ type: String, required: true })
const props = defineProps({
  options: { type: Array, required: true },
  etiquette: { type: String, required: true },
  aLaLigne: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
function choisir(v) { if (v) modele.value = v }
</script>

<template>
  <ToggleGroupRoot
    type="single"
    :model-value="modele"
    :aria-label="etiquette"
    :class="cn('max-w-full gap-0.5 rounded-3xl bg-muted p-1 text-muted-foreground', aLaLigne ? 'flex flex-wrap' : 'no-scrollbar inline-flex h-10 items-center overflow-x-auto rounded-full', props.class)"
    @update:model-value="choisir"
  >
    <ToggleGroupItem
      v-for="o in options"
      :key="o.valeur"
      :value="o.valeur"
      v-bind="o.attrs"
      type="button"
      class="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:text-muted-foreground dark:data-[state=on]:bg-input/40 dark:data-[state=on]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
    >
      <Icone v-if="o.icone" :icone="o.icone" />
      {{ o.libelle }}
      <span v-if="o.compte != null" class="tabular-nums text-muted-foreground">{{ o.compte }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
