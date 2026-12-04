<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { AnimatePresence, Motion } from 'motion-v'
import { Add01Icon, Folder01Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import { store } from '@/lib/store.js'
import { adresses, pageDe } from './adresses.js'
import CategoriesProjets from './CategoriesProjets.vue'
import FormulaireProjet from './FormulaireProjet.vue'
import ListeProjets from './ListeProjets.vue'
import PageProjet from './PageProjet.vue'

/* La section Carte : les projets de la carte publique, la page d'un projet,
 * sa création et sa modification, et pour les administrateurs les catégories
 * en onglet. On passe d'une page à l'autre sans recharger l'écran. */
const route = useRoute()
const router = useRouter()

// Les catégories sont réservées aux administrateurs : un contributeur est ramené à la liste
if (route.name === 'carte-categories' && !store.isAdmin) router.replace(adresses.liste)
const vue = computed(() => {
  const v = pageDe(route)
  return v.page === 'categories' && !store.isAdmin ? { page: 'liste' } : v
})

// Le formulaire garde sa clé quand la création devient une modification (la
// ligne du projet vient d'être créée) : il n'est pas remonté en plein enregistrement
const cle = computed(() => ({ categories: 'liste', formulaire: 'formulaire' }[vue.value.page] || `${vue.value.page}-${vue.value.id ?? ''}`))
const onglets = [
  { valeur: 'liste', libelle: 'Projets', icone: Folder01Icon, attrs: { 'data-tab': 'projets' } },
  { valeur: 'categories', libelle: 'Catégories', icone: Tag01Icon, attrs: { 'data-tab': 'categories' } },
]
const onglet = computed({
  get: () => vue.value.page,
  set: (page) => router.replace(page === 'categories' ? adresses.categories : adresses.liste),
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
          <Button v-if="vue.page === 'liste'" id="contrib-new" as-child>
            <RouterLink :to="adresses.nouveau"><Icone :icone="Add01Icon" /> Nouveau projet</RouterLink>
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
