<script setup>
import { computed } from 'vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils.js'

/* Un choix parmi des pastilles qui passent à la ligne (ToggleGroup de
 * shadcn-vue) : la catégorie d'un projet, ou plusieurs couches de la carte
 * (`multiple`). Chaque option porte son icône telle que la carte publique
 * l'affiche (`icone`, une classe enregistrée par l'espace), sa couleur
 * (`couleur`, tant qu'elle n'est pas choisie) et des attributs (`attrs`). En
 * choix simple, un second clic ne vide pas le choix. */
const modele = defineModel({ type: [String, Array], default: null })
const props = defineProps({
  options: { type: Array, required: true },
  etiquette: { type: String, required: true },
  multiple: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
const choisis = computed(() => (props.multiple ? modele.value || [] : [modele.value]))
function choisir(v) {
  if (props.multiple) modele.value = v
  else if (v) modele.value = v
}
</script>

<template>
  <ToggleGroup
    :type="multiple ? 'multiple' : 'single'"
    variant="outline"
    :spacing="2"
    :model-value="modele"
    :aria-label="etiquette"
    :class="cn('w-full flex-wrap', props.class)"
    @update:model-value="choisir"
  >
    <ToggleGroupItem
      v-for="o in options"
      :key="o.valeur"
      :value="o.valeur"
      v-bind="o.attrs"
      class="h-9 gap-2 px-3.5 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground [&_i]:text-[0.8rem]"
    >
      <i v-if="o.icone" :class="o.icone" :style="choisis.includes(o.valeur) || !o.couleur ? null : { color: o.couleur }" aria-hidden="true" />
      {{ o.libelle }}
    </ToggleGroupItem>
  </ToggleGroup>
</template>
