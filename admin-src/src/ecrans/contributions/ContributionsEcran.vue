<script setup>
import { computed, ref, watch } from 'vue'
import { FolderOpen, Plus, Tags } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import EnTete from '@console/ui/EnTete.vue'
import Onglets from '@console/ui/Onglets.vue'
import { remplacerAdresse } from '@console/lib/navigation.js'
import ListeProjets from './ListeProjets.vue'
import CategoriesProjets from './CategoriesProjets.vue'
import FormulaireProjet from './FormulaireProjet.vue'

/* La section Contributions de l'administration, réécrite en Vue : les projets
 * de la carte et, pour les admins, leurs catégories (onglet qui remplace
 * l'ancienne entrée Catégories du menu). L'adresse dit quelle page montrer :
 *   /admin/contributions/            la liste des projets
 *   /admin/contributions/123/        la liste, fiche du projet 123 ouverte
 *   /admin/contributions/categories/ les catégories (admins)
 *   /admin/contributions/nouveau/    un nouveau projet
 *   /admin/contributions/modifier/123/ la modification du projet 123 */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, parametres, router } = props.contexte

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

const nomEspace = ref(store.city)
api.getBranding?.().then((b) => { if (b?.brand_name) nomEspace.value = b.brand_name }).catch(() => {})

const onglets = [
  { valeur: 'projets', libelle: 'Projets', icone: FolderOpen, attrs: { 'data-tab': 'projets' } },
  { valeur: 'categories', libelle: 'Catégories', icone: Tags, attrs: { 'data-tab': 'categories' } },
]
const texte = computed(() => {
  if (onglet.value === 'categories') return 'Les catégories rangent les projets sur la carte : chacune a son icône, sa couleur et le style de ses tracés.'
  return store.isAdmin
    ? 'Les contributeurs proposent des projets, un admin les relit puis les publie sur la carte.'
    : 'Proposez un projet : un admin de l\'espace le relira avant de le publier sur la carte.'
})
const categories = ref(null)
</script>

<template>
  <FormulaireProjet v-if="formulaire" :id="formulaire.id" />
  <div v-else class="relative mx-auto max-w-[1080px]">
    <EnTete :chapeau="`Espace ${nomEspace}`" titre="Contributions." suite="Les projets de la carte." :texte="texte">
      <Bouton v-if="onglet === 'projets'" id="contrib-new" lien="/admin/contributions/nouveau/">
        <Plus class="h-4 w-4" aria-hidden="true" /> Nouveau projet
      </Bouton>
      <Bouton v-else id="cat-add-btn" @click="categories?.nouvelle()">
        <Plus class="h-4 w-4" aria-hidden="true" /> Nouvelle catégorie
      </Bouton>
    </EnTete>

    <Onglets v-if="store.isAdmin" v-model="onglet" :options="onglets" etiquette="Pages de la section Contributions" class="relative mt-8" />

    <ListeProjets v-if="onglet === 'projets'" :fiche-initiale="ficheInitiale" :class="store.isAdmin ? 'mt-6' : 'mt-10'" />
    <CategoriesProjets v-else ref="categories" class="mt-6" />
  </div>
</template>
