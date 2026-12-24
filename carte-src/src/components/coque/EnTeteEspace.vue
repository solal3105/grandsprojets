<script setup>
import { Search01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import MenuEspace from '@/components/coque/MenuEspace.vue'
import { Kbd } from '@/components/ui/kbd'

/* L'en-tête du panneau : l'espace et son menu, puis la recherche (quand
 * l'espace l'a gardée), qui trouve un projet, un chantier, un signalement ou
 * une adresse. Sur téléphone, tout tient dans la barre du haut. */
const props = defineProps({
  espace: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})
defineEmits(['chercher'])

const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const recherche = props.espace.reglages.has('search')
</script>

<template>
  <header v-if="compact" class="flex items-center gap-2">
    <MenuEspace :espace="espace" compact />
    <button
      v-if="recherche"
      type="button"
      class="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/80 transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground print:hidden"
      aria-label="Chercher un projet ou une adresse"
      @click="$emit('chercher')"
    >
      <Icone :icone="Search01Icon" class="size-[1.15rem]" />
    </button>
  </header>

  <header v-else class="space-y-3">
    <MenuEspace :espace="espace" />
    <button
      v-if="recherche"
      type="button"
      class="flex h-11 w-full items-center gap-2.5 rounded-2xl bg-foreground/[0.055] pr-2 pl-3.5 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/[0.085] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground print:hidden"
      @click="$emit('chercher')"
    >
      <Icone :icone="Search01Icon" class="size-4 shrink-0" />
      <span class="flex-1 truncate">Chercher un projet, une adresse…</span>
      <Kbd class="bg-background/80 dark:bg-white/10">{{ mac ? '⌘' : 'Ctrl' }} K</Kbd>
    </button>
  </header>
</template>
