<script setup>
import { computed, provide, reactive, ref } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import {
  Add01Icon, Download01Icon, InboxIcon, LockIcon, Settings02Icon, Tag01Icon, TaskDone01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import { PAGES, lirePage } from './adresses.js'
import CategoriesSignalement from './CategoriesSignalement.vue'
import FileSignalements from './FileSignalements.vue'
import ReglagesSignalement from './ReglagesSignalement.vue'
import StatutsSignalement from './StatutsSignalement.vue'

/* La section Signalement : la file des signalements des habitants, que toute
 * l'équipe traite, et pour les administrateurs ce qu'on peut signaler, les
 * mots des statuts et les réglages du module, en onglets. Les catégories et
 * les statuts de l'espace sont lus une fois et partagés par les onglets. La
 * file contient des données personnelles : la section est fermée à qui n'est
 * pas de l'équipe, la base restant la vraie barrière. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, router } = props.contexte

const equipe = store.isAdmin || store.isInvited
const page = ref(store.isAdmin ? lirePage(location.pathname) : 'file')
const referentiel = reactive({ categories: [], statuts: [], lu: false })

async function relireReferentiel() {
  const [categories, statuts] = await Promise.all([api.getParticiperCategories(), api.getParticiperStatuts()])
  Object.assign(referentiel, { categories, statuts, lu: true })
}
if (equipe) relireReferentiel()
provide('referentiel', referentiel)
provide('relireReferentiel', relireReferentiel)

const onglets = [
  { valeur: 'file', libelle: 'Signalements', icone: InboxIcon, attrs: { 'data-tab': 'file' } },
  { valeur: 'categories', libelle: 'Catégories', icone: Tag01Icon, attrs: { 'data-tab': 'categories' } },
  { valeur: 'statuts', libelle: 'Statuts', icone: TaskDone01Icon, attrs: { 'data-tab': 'statuts' } },
  { valeur: 'reglages', libelle: 'Réglages', icone: Settings02Icon, attrs: { 'data-tab': 'reglages' } },
]
const onglet = computed({
  get: () => page.value,
  set: (p) => {
    router.navigate(PAGES[p] + location.search, { replace: true, skipRender: true })
    page.value = p
  },
})
// Une adresse qui ne correspond à rien, ou réservée, est ramenée à la page montrée
if (equipe && location.pathname !== PAGES[page.value]) router.navigate(PAGES[page.value] + location.search, { replace: true, skipRender: true })

const file = ref(null)
const categories = ref(null)
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete titre="Signalement">
      <template v-if="equipe">
        <Button v-if="page === 'file'" id="pt-export-btn" variant="outline" :disabled="file?.exportEnCours" @click="file?.exporter()">
          <Icone :icone="Download01Icon" /> Exporter en tableur
        </Button>
        <Button v-else-if="page === 'categories'" id="ptcat-add" @click="categories?.nouvelle()">
          <Icone :icone="Add01Icon" /> Nouvelle catégorie
        </Button>
      </template>
    </EnTete>

    <EtatVide v-if="!equipe" seul class="mt-8" :icone="LockIcon" titre="Section réservée à l'équipe" texte="Les signalements des habitants ne sont lisibles que par l'équipe de la collectivité. Demandez à un administrateur de l'espace de vous inviter." />

    <Onglets v-else-if="store.isAdmin" v-model="onglet" :options="onglets" etiquette="Pages de la section Signalement" ligne class="mt-6">
      <AnimatePresence mode="wait" :initial="false">
        <Motion :key="page" :initial="{ opacity: 0, y: 6 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }">
          <FileSignalements v-if="page === 'file'" ref="file" />
          <CategoriesSignalement v-else-if="page === 'categories'" ref="categories" />
          <StatutsSignalement v-else-if="page === 'statuts'" />
          <ReglagesSignalement v-else />
        </Motion>
      </AnimatePresence>
    </Onglets>

    <FileSignalements v-else ref="file" class="mt-8" />
  </div>
</template>
