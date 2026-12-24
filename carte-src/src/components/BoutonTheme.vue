<script setup>
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { useTheme } from '@admin/theme.js'

/* Le bouton qui passe du thème clair au sombre, et retour. Son habillage
 * (verre, taille) vient de la page qui le pose. */
const { theme, basculer } = useTheme()
</script>

<template>
  <button
    type="button"
    class="flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    :aria-label="theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'"
    @click="basculer"
  >
    <Icone :icone="theme === 'dark' ? Sun03Icon : Moon02Icon" class="size-5" />
  </button>
</template>
