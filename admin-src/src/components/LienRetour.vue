<script setup>
import { RouterLink } from 'vue-router'
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'
import Icone from './Icone.vue'

/* Le lien qui remonte d'un cran (vers la liste, vers le projet), au-dessus du
 * titre. Un vrai lien : il s'ouvre aussi dans un nouvel onglet. */
defineProps({ vers: { type: [String, Object], required: true } })
</script>

<template>
  <RouterLink :to="vers" class="mb-4 flex w-fit items-center gap-1.5 rounded-full text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4">
    <Icone :icone="ArrowLeft01Icon" /><slot />
  </RouterLink>
</template>
