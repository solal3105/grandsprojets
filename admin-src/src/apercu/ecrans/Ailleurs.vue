<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import EnTete from '@console/ui/EnTete.vue'

/* Les sections de la console que la maquette ne dessine pas : on dit pourquoi
 * plutôt que de griser le lien. */
const route = useRoute()
const SECTIONS = {
  diagnostic: {
    titre: 'Diagnostic terrain.',
    texte: "Cette section ne passerait pas en Vue : l'assistant IA de diagnostic la remplace. En attendant, elle recevrait seulement les couleurs et les polices de la nouvelle console.",
  },
  categories: {
    titre: 'Catégories.',
    texte: "Cette section n'est pas dessinée dans la maquette. Elle suivrait la même grammaire : un titre en deux temps, des cartes pour chaque catégorie, la couleur de la catégorie comme seul accent.",
  },
  structure: {
    titre: 'Structure.',
    texte: "Cette section n'est pas dessinée dans la maquette. Elle suivrait la même grammaire : la marque de l'espace, ses logos et ses fonds de carte, avec un aperçu de la carte publique à côté.",
  },
}
const section = computed(() => SECTIONS[route.params.section] ?? SECTIONS.categories)
</script>

<template>
  <div class="mx-auto max-w-[1080px]">
    <EnTete chapeau="Hors maquette" :titre="section.titre" :texte="section.texte" />
  </div>
</template>
