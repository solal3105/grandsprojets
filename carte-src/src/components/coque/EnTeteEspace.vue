<script setup>
import { computed } from 'vue'
import { Search01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Kbd } from '@/components/ui/kbd'
import { useTheme } from '@/composables/theme.js'
import { initialesNom } from '@admin/texte.js'

/* L'espace : son logo (celui du thème), son nom, et la recherche, qui trouve
 * un projet, un chantier, un signalement ou une adresse. La couleur de
 * l'espace ne marque que sa vignette, quand il n'a pas de logo. */
const props = defineProps({
  espace: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})
defineEmits(['chercher'])

const { theme } = useTheme()
const logo = computed(() => (theme.value === 'dark' ? props.espace.logoSombre : props.espace.logo))
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
</script>

<template>
  <header class="flex items-center gap-3">
    <RouterLink
      :to="{ name: 'carte', params: { ville: espace.ville, module: espace.modules[0].cle } }"
      class="flex min-w-0 flex-1 items-center gap-3 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
    >
      <img v-if="logo" :src="logo" alt="" class="w-auto shrink-0 object-contain object-left" :class="compact ? 'h-8 max-w-20' : 'h-9 max-w-28'" />
      <span
        v-else
        class="flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white"
        :style="{ backgroundColor: espace.couleur }"
        aria-hidden="true"
      >{{ initialesNom(espace.nom) }}</span>
      <span class="min-w-0">
        <span class="block truncate font-heading text-[0.9375rem] leading-tight font-semibold tracking-tight">{{ espace.nom }}</span>
        <span v-if="!compact" class="block truncate text-xs text-muted-foreground">Les projets de votre territoire</span>
      </span>
    </RouterLink>
    <button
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
