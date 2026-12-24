<script setup>
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { ref } from 'vue'
import Icone from '@/components/Icone.vue'
import { Input } from '@/components/ui/input'

/* Le champ de recherche des pages des villes : la loupe, le texte, et la
 * croix qui le vide et rend la main au champ. Entrée dans le champ le valide
 * (`valider`). */
defineProps({
  libelle: { type: String, required: true },
  exemple: { type: String, default: '' },
})
const emit = defineEmits(['valider'])
const texte = defineModel({ type: String, default: '' })
const champ = ref()

function vider() {
  texte.value = ''
  champ.value?.$el?.focus()
}
</script>

<template>
  <div class="relative">
    <Icone :icone="Search01Icon" class="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
    <Input
      ref="champ"
      v-model="texte"
      type="search"
      :aria-label="libelle"
      :placeholder="exemple || libelle"
      autocomplete="off"
      spellcheck="false"
      class="h-12 rounded-full bg-foreground/[0.06] pr-12 pl-11 text-[0.9375rem] md:text-[0.9375rem] [&::-webkit-search-cancel-button]:hidden"
      @keydown.enter="emit('valider')"
    />
    <button
      v-if="texte"
      type="button"
      class="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      aria-label="Effacer la recherche"
      @click="vider"
    >
      <Icone :icone="Cancel01Icon" class="size-4" />
    </button>
  </div>
</template>
