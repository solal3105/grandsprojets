<script setup>
import { Search } from 'lucide-vue-next'
import { Input } from '@console/components/ui/input'

/* Le champ de recherche d'une liste : une loupe, un texte d'invite, et une
 * étiquette lue par les lecteurs d'écran (l'invite disparaît à la frappe). */
defineOptions({ inheritAttrs: false })
const modele = defineModel({ type: String, default: '' })
defineProps({
  etiquette: { type: String, required: true },
  indication: { type: String, required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <label :class="['relative block', $props.class]">
    <span class="sr-only">{{ etiquette }}</span>
    <Search class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    <Input v-model="modele" v-bind="$attrs" type="search" :placeholder="indication" class="pl-8" />
  </label>
</template>
