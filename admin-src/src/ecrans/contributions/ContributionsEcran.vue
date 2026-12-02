<script setup>
import { computed, ref, watch } from 'vue'
import { FolderOpen, Plus, Tags } from 'lucide-vue-next'
import { Button } from '@console/components/ui/button'
import EnTetePage from '@console/components/EnTetePage.vue'
import { remplacerAdresse, suivreLien } from '@console/lib/navigation.js'
import ListeProjets from './ListeProjets.vue'
import CategoriesProjets from './CategoriesProjets.vue'
import FormulaireProjet from './FormulaireProjet.vue'

/* La section Contributions de l'administration : les projets de la carte et,
 * pour les admins, leurs catégories (onglet qui remplace l'ancienne entrée
 * Catégories du menu). L'adresse dit quelle page montrer :
 *   /admin/contributions/            la liste des projets
 *   /admin/contributions/123/        la liste, fiche du projet 123 ouverte
 *   /admin/contributions/categories/ les catégories (admins)
 *   /admin/contributions/nouveau/    un nouveau projet
 *   /admin/contributions/modifier/123/ la modification du projet 123 */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, parametres, router } = props.contexte

const formulaire = parametres.id === 'nouveau' ? { id: null }
  : parametres.id === 'modifier' && /^\d+$/.test(parametres.sub || '') ? { id: Number(parametres.sub) }
  : null
const ficheInitiale = /^\d+$/.test(parametres.id || '') ? Number(parametres.id) : null
const onglet = ref(parametres.id === 'categories' && store.isAdmin ? 'categories' : 'projets')

const ADRESSES = { projets: '/admin/contributions/', categories: '/admin/contributions/categories/' }
// Une adresse qui ne correspond à rien (catégories pour un contributeur, fiche
// d'un autre espace après un changement d'espace) est ramenée à la page montrée
if (!formulaire && !ficheInitiale) remplacerAdresse(ADRESSES[onglet.value], router)
watch(onglet, (o) => router.navigate(ADRESSES[o], { skipRender: true }))

// Un clic avec une touche (nouvel onglet) garde le comportement du navigateur
function changerOnglet(e, valeur) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  onglet.value = valeur
}
const onglets = [
  { valeur: 'projets', libelle: 'Projets', icone: FolderOpen },
  { valeur: 'categories', libelle: 'Catégories', icone: Tags },
]
const texte = computed(() => {
  if (onglet.value === 'categories') return 'Les catégories rangent les projets sur la carte : chacune a son icône, sa couleur et le style de ses tracés.'
  return store.isAdmin
    ? 'Les contributeurs proposent des projets, un administrateur les relit puis les publie sur la carte.'
    : 'Proposez un projet : un administrateur de l\'espace le relira avant de le publier sur la carte.'
})
const categories = ref(null)
</script>

<template>
  <FormulaireProjet v-if="formulaire" :id="formulaire.id" />
  <div v-else class="mx-auto max-w-6xl">
    <EnTetePage titre="Contributions" :texte="texte">
      <Button v-if="onglet === 'projets'" id="contrib-new" as="a" href="/admin/contributions/nouveau/" @click="suivreLien($event, '/admin/contributions/nouveau/', router)">
        <Plus /> Nouveau projet
      </Button>
      <Button v-else id="cat-add-btn" @click="categories?.nouvelle()">
        <Plus /> Nouvelle catégorie
      </Button>
    </EnTetePage>

    <!-- Les deux pages de la section : des liens soulignés, distincts des filtres de la liste -->
    <nav v-if="store.isAdmin" aria-label="Pages de la section Contributions" class="mt-6 flex gap-6 border-b">
      <a
        v-for="o in onglets"
        :key="o.valeur"
        :href="ADRESSES[o.valeur]"
        :data-tab="o.valeur"
        :aria-current="onglet === o.valeur ? 'page' : undefined"
        :class="['-mb-px inline-flex h-10 items-center gap-2 border-b-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4',
                 onglet === o.valeur ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground']"
        @click="changerOnglet($event, o.valeur)"
      >
        <component :is="o.icone" aria-hidden="true" />
        {{ o.libelle }}
      </a>
    </nav>

    <ListeProjets v-if="onglet === 'projets'" :fiche-initiale="ficheInitiale" class="mt-6" />
    <CategoriesProjets v-else ref="categories" class="mt-6" />
  </div>
</template>
