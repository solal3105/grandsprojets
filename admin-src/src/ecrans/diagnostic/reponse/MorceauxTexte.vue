<script setup>
import Renvoi from './Renvoi.vue'

/* Les morceaux d'une ligne de la réponse (texte.js) : texte, gras, liens vers
 * le web (ouverts à côté, leur domaine en clair) et renvois vers la carte. */
defineProps({
  morceaux: { type: Array, required: true },
  couleur: { type: Function, required: true },
  echange: { type: Object, required: true },
})
</script>

<template>
  <template v-for="(m, j) in morceaux" :key="j">
    <strong v-if="m.type === 'gras'" class="font-semibold text-foreground">{{ m.texte }}</strong>
    <a v-else-if="m.type === 'lien'" :href="m.url" target="_blank" rel="noopener noreferrer" class="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
      {{ m.texte }}<span class="ml-1 text-xs font-normal text-muted-foreground no-underline">{{ m.domaine }}</span>
    </a>
    <span v-else-if="m.type === 'renvois'" class="whitespace-nowrap">
      <Renvoi v-for="r in m.renvois" :key="r.ref" :renvoi="r" :couleur="couleur(r.ref)" :echange="echange" />
    </span>
    <template v-else>{{ m.texte }}</template>
  </template>
</template>
