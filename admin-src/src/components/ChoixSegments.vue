<script setup>
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

/* Un choix parmi quelques options, à l'allure des onglets de shadcn-vue : un
 * filtre de liste, un rôle, une famille d'icônes. C'est un groupe de boutons
 * à bascule (clavier et lecteurs d'écran inclus), pas des onglets : il ne
 * change pas de page. Chaque option peut porter un nombre (`compte`) et des
 * attributs (`attrs`). `aLaLigne` fait passer les options à la ligne plutôt
 * que de cacher les dernières hors de vue. */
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
    :class="cn('max-w-full gap-1 rounded-lg bg-muted p-1 text-muted-foreground', aLaLigne ? 'flex flex-wrap' : 'inline-flex h-9 items-center overflow-x-auto', props.class)"
    @update:model-value="choisir"
  >
    <ToggleGroupItem
      v-for="o in options"
      :key="o.valeur"
      :value="o.valeur"
      v-bind="o.attrs"
      type="button"
      class="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-all hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow [&_svg]:size-4 [&_svg]:shrink-0"
    >
      <component :is="o.icone" v-if="o.icone" aria-hidden="true" />
      {{ o.libelle }}
      <span v-if="o.compte != null" class="tabular-nums text-muted-foreground">{{ o.compte }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
