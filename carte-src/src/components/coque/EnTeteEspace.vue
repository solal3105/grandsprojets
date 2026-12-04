<script setup>
import { Search01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import MenuEspace from '@/components/coque/MenuEspace.vue'
import { Kbd } from '@/components/ui/kbd'

/* L'en-tête du panneau : l'espace et son menu, et la recherche (quand
 * l'espace l'a gardée), qui trouve un projet, un chantier, un signalement ou
 * une adresse. */
const props = defineProps({
  espace: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})
defineEmits(['chercher'])

const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const recherche = props.espace.reglages.has('search')
</script>

<template>
  <header class="flex items-center gap-3">
    <MenuEspace :espace="espace" :compact="compact" />
    <button
      v-if="recherche"
      type="button"
      class="group flex h-10 shrink-0 items-center gap-2 rounded-full bg-foreground/[0.06] pr-2 pl-3 text-sm text-muted-foreground transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
      :class="compact && 'size-10 justify-center px-0'"
      @click="$emit('chercher')"
    >
      <Icone :icone="Search01Icon" class="size-4" />
      <span :class="compact ? 'sr-only' : ''">Chercher</span>
      <Kbd v-if="!compact" class="bg-background/80 dark:bg-white/10">{{ mac ? '⌘' : 'Ctrl' }} K</Kbd>
    </button>
  </header>
</template>
