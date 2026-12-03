<script setup>
import { cn } from '@/lib/utils.js'

/* Une couleur choisie au nuancier du système, montrée en pastille avec son
 * code. `id` va au champ, pour que son étiquette (FieldLabel for) le désigne. */
const couleur = defineModel({ type: String, default: '#000000' })
const props = defineProps({
  id: { type: String, required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <label :class="cn('inline-flex h-10 w-fit! cursor-pointer items-center gap-3 rounded-3xl bg-input/50 pr-4 pl-1.5 transition-colors hover:bg-input/70 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30', props.class)">
    <input :id="id" v-model="couleur" type="color" class="pastille-couleur">
    <span class="font-mono text-xs text-muted-foreground uppercase">{{ couleur }}</span>
  </label>
</template>
