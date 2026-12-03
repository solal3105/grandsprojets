<script setup>
import { computed, provide, ref } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import { Add01Icon, Folder01Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses, lireAdresse } from './adresses.js'
import CategoriesProjets from './CategoriesProjets.vue'
import FormulaireProjet from './FormulaireProjet.vue'
import ListeProjets from './ListeProjets.vue'
import PageProjet from './PageProjet.vue'

/* La section Carte : les projets de la carte publique, la page d'un projet,
 * sa création et sa modification, et pour les administrateurs les catégories
 * (onglet qui remplace l'ancienne entrée Catégories du menu). On passe d'une
 * page à l'autre sans recharger l'écran : l'adresse suit, et le retour du
 * navigateur remonte l'écran à l'adresse précédente. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, router } = props.contexte

const vue = ref(lireAdresse(location.pathname))
// Les catégories sont réservées aux administrateurs
if (vue.value.page === 'categories' && !store.isAdmin) vue.value = { page: 'liste' }
// Une adresse qui ne correspond à rien est ramenée à la page montrée
if (vue.value.page === 'liste' && location.pathname !== adresses.liste) router.navigate(adresses.liste + location.search, { replace: true, skipRender: true })

/** Ouvre une autre page de la section, l'adresse suit. */
function naviguer(adresse, { remplacer = false } = {}) {
  router.navigate(adresse, { replace: remplacer, skipRender: true })
  vue.value = lireAdresse(adresse)
  window.scrollTo({ top: 0 })
}
provide('naviguer', naviguer)

const cle = computed(() => (vue.value.page === 'categories' ? 'liste' : `${vue.value.page}-${vue.value.id ?? ''}`))
const onglets = [
  { valeur: 'liste', libelle: 'Projets', icone: Folder01Icon, attrs: { 'data-tab': 'projets' } },
  { valeur: 'categories', libelle: 'Catégories', icone: Tag01Icon, attrs: { 'data-tab': 'categories' } },
]
const onglet = computed({
  get: () => vue.value.page,
  set: (page) => naviguer(page === 'categories' ? adresses.categories : adresses.liste, { remplacer: true }),
})
const categories = ref(null)
</script>

<template>
  <AnimatePresence mode="wait" :initial="false">
    <Motion
      :key="cle"
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :exit="{ opacity: 0, y: -4 }"
      :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
    >
      <FormulaireProjet v-if="vue.page === 'formulaire'" :id="vue.id" />
      <PageProjet v-else-if="vue.page === 'projet'" :id="vue.id" />

      <div v-else :class="['mx-auto', vue.page === 'liste' ? 'max-w-[100rem]' : 'max-w-6xl']">
        <EnTete titre="Carte" module="carte">
          <Button v-if="vue.page === 'liste'" id="contrib-new" as="a" :href="adresses.nouveau" @click="suivreLien($event, adresses.nouveau, { navigate: naviguer })">
            <Icone :icone="Add01Icon" /> Nouveau projet
          </Button>
          <Button v-else id="cat-add-btn" @click="categories?.nouvelle()">
            <Icone :icone="Add01Icon" /> Nouvelle catégorie
          </Button>
        </EnTete>

        <Onglets v-if="store.isAdmin" v-model="onglet" :options="onglets" etiquette="Pages de la section Carte" ligne class="mt-6">
          <ListeProjets v-if="vue.page === 'liste'" />
          <CategoriesProjets v-else ref="categories" />
        </Onglets>
        <ListeProjets v-else class="mt-8" />
      </div>
    </Motion>
  </AnimatePresence>
</template>
