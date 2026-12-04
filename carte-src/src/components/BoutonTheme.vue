<script setup>
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { useTheme } from '@/composables/theme.js'

/* Le bouton qui passe du thème clair au sombre, et retour. Son habillage
 * (verre, taille) vient de la page qui le pose. */
const { theme, basculer } = useTheme()
</script>

<template>
  <button
    type="button"
    class="flex items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
    :aria-label="theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'"
    @click="basculer"
  >
    <Icone :icone="theme === 'dark' ? Sun03Icon : Moon02Icon" class="size-5" />
  </button>
</template>
