<script setup>
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import Icone from './Icone.vue'

/* Le champ de recherche d'une liste : une loupe, un texte d'invite, une
 * étiquette lue par les lecteurs d'écran (l'invite disparaît à la frappe), et
 * une croix qui efface la recherche. */
defineOptions({ inheritAttrs: false })
const modele = defineModel({ type: String, default: '' })
defineProps({
  etiquette: { type: String, required: true },
  indication: { type: String, required: true },
  class: { type: null, default: undefined },
})
</script>

<template>
  <InputGroup :class="['h-10', $props.class]">
    <InputGroupAddon><Icone :icone="Search01Icon" /></InputGroupAddon>
    <InputGroupInput v-model="modele" v-bind="$attrs" type="search" :placeholder="indication" :aria-label="etiquette" class="[&::-webkit-search-cancel-button]:hidden" />
    <InputGroupAddon v-if="modele" align="inline-end">
      <InputGroupButton size="icon-xs" aria-label="Effacer la recherche" @click="modele = ''"><Icone :icone="Cancel01Icon" /></InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</template>
