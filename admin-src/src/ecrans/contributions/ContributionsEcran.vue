<script setup>
import { computed, provide, ref } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import { Add01Icon, Folder01Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses, lireAdresse } from './adresses.js'
import CategoriesProjets from './CategoriesProjets.vue'
import FormulaireProjet from './FormulaireProjet.vue'
import ListeProjets from './ListeProjets.vue'
import PageProjet from './PageProjet.vue'

/* La section Contributions : la liste des projets de la carte, la page d'un
 * projet, sa création et sa modification, et pour les administrateurs les
 * catégories (onglet qui remplace l'ancienne entrée Catégories du menu).
 * On passe d'une page à l'autre sans recharger l'écran : l'adresse suit, et
 * le retour du navigateur remonte l'écran à l'adresse précédente. */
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
  { page: 'liste', adresse: adresses.liste, libelle: 'Projets', icone: Folder01Icon },
  { page: 'categories', adresse: adresses.categories, libelle: 'Catégories', icone: Tag01Icon },
]
const texte = computed(() => {
  if (vue.value.page === 'categories') return 'Les catégories rangent les projets sur la carte : chacune a son icône, sa couleur et le style de ses tracés.'
  return store.isAdmin
    ? 'Les projets proposés par l\'équipe. Un administrateur les relit, puis les publie sur la carte de l\'espace.'
    : 'Proposez un projet : un administrateur de l\'espace le relira avant de le publier sur la carte.'
})
const categories = ref(null)
function ouvrirOnglet(e, o) {
  suivreLien(e, o.adresse, { navigate: (a) => naviguer(a, { remplacer: true }) })
}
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

      <div v-else class="mx-auto max-w-6xl">
        <EnTete surtitre="Carte des projets" titre="Contributions." suite="Ce que la carte montre aux habitants." :texte="texte">
          <Button v-if="vue.page === 'liste'" id="contrib-new" size="lg" as="a" :href="adresses.nouveau" @click="suivreLien($event, adresses.nouveau, { navigate: naviguer })">
            <Icone :icone="Add01Icon" /> Nouveau projet
          </Button>
          <Button v-else id="cat-add-btn" size="lg" @click="categories?.nouvelle()">
            <Icone :icone="Add01Icon" /> Nouvelle catégorie
          </Button>
        </EnTete>

        <!-- Les deux pages de la section : des liens soulignés, distincts des filtres de la liste -->
        <nav v-if="store.isAdmin" aria-label="Pages de la section Contributions" class="mt-10 flex gap-6 border-b">
          <a
            v-for="o in onglets"
            :key="o.page"
            :href="o.adresse"
            :data-tab="o.page === 'liste' ? 'projets' : 'categories'"
            :aria-current="vue.page === o.page ? 'page' : undefined"
            :class="['-mb-px inline-flex h-11 items-center gap-2 border-b-2 text-sm font-medium transition-colors outline-none focus-visible:text-foreground [&_svg]:size-4',
                     vue.page === o.page ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground']"
            @click="ouvrirOnglet($event, o)"
          >
            <Icone :icone="o.icone" />
            {{ o.libelle }}
          </a>
        </nav>

        <ListeProjets v-if="vue.page === 'liste'" :class="store.isAdmin ? 'mt-8' : 'mt-10'" />
        <CategoriesProjets v-else ref="categories" class="mt-8" />
      </div>
    </Motion>
  </AnimatePresence>
</template>
