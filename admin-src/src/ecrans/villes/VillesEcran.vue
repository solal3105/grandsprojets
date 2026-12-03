<script setup>
import { provide, ref } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import PageReservee from '@/components/PageReservee.vue'
import { adresses, lireAdresse } from './adresses.js'
import FormulaireVille from './FormulaireVille.vue'
import ListeVilles from './ListeVilles.vue'

/* La page Villes des super administrateurs : toutes les villes de la
 * plateforme, la création d'une ville et sa suppression. Le nom, les logos,
 * la couleur et la carte d'une ville se règlent dans sa page Structure, où
 * mène chaque ligne. La base garde la même règle que cette page. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, router } = props.contexte

const page = ref(lireAdresse(location.pathname))
if (page.value === 'liste' && location.pathname !== adresses.liste) router.navigate(adresses.liste + location.search, { replace: true, skipRender: true })

/** Ouvre une autre page de la section, l'adresse suit. */
function naviguer(adresse, { remplacer = false } = {}) {
  router.navigate(adresse, { replace: remplacer, skipRender: true })
  page.value = lireAdresse(adresse)
  window.scrollTo({ top: 0 })
}
provide('naviguer', naviguer)
</script>

<template>
  <PageReservee
    v-if="!store.isGlobalAdmin"
    titre="Villes"
    texte="Créer ou supprimer une ville vaut pour toute la plateforme : demandez-le à un super administrateur. Le nom, la couleur et les logos de votre ville se règlent dans la page Structure."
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
