<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'

/* Une icône Hugeicons au trait du preset (2), décorative : le texte voisin
 * ou l'étiquette du bouton dit ce qu'elle montre. */
defineProps({ icone: { type: [Array, Object], required: true } })
</script>

<template>
  <HugeiconsIcon :icon="icone" :stroke-width="2" aria-hidden="true" />
</template>
