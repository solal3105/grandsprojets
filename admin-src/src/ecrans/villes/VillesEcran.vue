<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { AnimatePresence, Motion } from 'motion-v'
import PageReservee from '@/components/PageReservee.vue'
import FormulaireVille from './FormulaireVille.vue'
import ListeVilles from './ListeVilles.vue'
import { store } from '@/lib/store.js'

/* La page Villes des super administrateurs : toutes les villes de la
 * plateforme, la création d'une ville et sa suppression. Le nom, les logos,
 * la couleur et la carte d'une ville se règlent dans sa page Structure, où
 * mène chaque ligne. La base garde la même règle que cette page. */
const route = useRoute()
const page = computed(() => (route.name === 'villes-nouvelle' ? 'formulaire' : 'liste'))

// La page Structure est celle des administrateurs : un contributeur s'adresse à eux
const reglageDeLaVille = store.isAdmin
  ? 'Le nom, la couleur et les logos de votre ville se règlent dans la page Structure.'
  : 'Le nom, la couleur et les logos de votre ville sont réglés par ses administrateurs : demandez-leur de les changer.'
</script>

<template>
  <PageReservee
    v-if="!store.isGlobalAdmin"
    titre="Villes"
    :texte="`Créer ou supprimer une ville vaut pour toute la plateforme : demandez-le à un super administrateur. ${reglageDeLaVille}`"
  />
  <AnimatePresence v-else mode="wait" :initial="false">
    <Motion
      :key="page"
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :exit="{ opacity: 0, y: -4 }"
      :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
    >
      <FormulaireVille v-if="page === 'formulaire'" />
      <ListeVilles v-else />
    </Motion>
  </AnimatePresence>
</template>
