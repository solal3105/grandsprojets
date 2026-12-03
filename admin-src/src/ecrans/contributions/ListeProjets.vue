<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { suivreLien } from '@/lib/navigation.js'
import { Add01Icon, Clock01Icon, Folder01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { nomCategorie } from '@/lib/categories.js'
import { PAR_PAGE, etatListe } from './etat.js'
import { auteursEspace, gestesProjet } from './projets.js'
import { adresses } from './adresses.js'
import LigneProjet from './LigneProjet.vue'

/* La liste des projets de l'espace : onglets par état (avec leur nombre),
 * recherche, catégorie, tri, « mes projets » pour un contributeur, pages de
 * vingt. Les repères des essais de l'ancien écran (#contrib-*) sont gardés. */
const contexte = inject('contexte')
const { store, api, toast } = contexte

const etat = etatListe(store.city)
const projets = ref([])
const total = ref(0)
const chargement = ref(true)
const categories = ref([])
const equipe = ref(null)
const enCours = ref(new Set())
// Les nombres de l'espace, sans filtre : à valider, publiés
const chiffres = ref({ attente: null, publies: null })
// Les comptes des onglets, avec la recherche et la catégorie choisies
const comptesFiltres = ref(null)

const parCategorie = computed(() => Object.fromEntries(categories.value.map((c) => [c.category, c])))
const filtree = computed(() => !!(etat.recherche || etat.categorie || etat.miens))
// Pas de nombre tant que la base ne l'a pas rendu
const comptes = computed(() => comptesFiltres.value || chiffres.value)
const segments = computed(() => [
  { valeur: 'tous', libelle: 'Tous', compte: comptes.value.attente == null ? null : comptes.value.attente + comptes.value.publies, attrs: { 'data-status': '' } },
  { valeur: 'attente', libelle: 'À valider', icone: Clock01Icon, compte: comptes.value.attente, ton: 'attention', attrs: { 'data-status': 'pending' } },
  { valeur: 'publies', libelle: 'Publiés', icone: Tick02Icon, compte: comptes.value.publies, attrs: { 'data-status': 'approved' } },
])
// Une liste de reka-ui n'accepte pas la valeur vide : « toutes » en tient lieu
const TOUTES = 'toutes'
const categorie = computed({
  get: () => etat.categorie || TOUTES,
  set: (v) => { etat.categorie = v === TOUTES ? '' : v },
})

async function chargerChiffres() {
  try {
    const [attente, publies] = await Promise.all([
      api.listContributions({ page: 1, pageSize: 1, approved: false }),
      api.listContributions({ page: 1, pageSize: 1, approved: true }),
    ])
    chiffres.value = { attente: attente.count, publies: publies.count }
  } catch (e) {
    console.warn('[administration] chiffres des projets', e)
  }
}

let jeton = 0
async function charger() {
  const n = ++jeton
  chargement.value = true
  const [sortBy, sortDir] = etat.tri.split(':')
  const filtres = { search: etat.recherche, category: etat.categorie, mineOnly: etat.miens, sortBy, sortDir }
  const approved = { attente: false, publies: true }[etat.statut]
  try {
    const [liste, attente, publies] = await Promise.all([
      api.listContributions({ ...filtres, page: etat.page, pageSize: PAR_PAGE, approved }),
      filtree.value ? api.listContributions({ ...filtres, page: 1, pageSize: 1, approved: false }) : null,
      filtree.value ? api.listContributions({ ...filtres, page: 1, pageSize: 1, approved: true }) : null,
    ])
    if (n !== jeton) return
    // Après une suppression, la dernière page peut être devenue vide
    if (!liste.items.length && etat.page > 1 && liste.count > 0) { etat.page = Math.ceil(liste.count / PAR_PAGE); return }
    projets.value = liste.items
    total.value = liste.count
    comptesFiltres.value = filtree.value ? { attente: attente.count, publies: publies.count } : null
  } catch (e) {
    if (n !== jeton) return
    toast(`La liste n'a pas pu se charger : ${e.message}`, 'error')
    projets.value = []
    total.value = 0
  }
  chargement.value = false
}

let minuterie
watch(() => etat.recherche, () => { clearTimeout(minuterie); minuterie = setTimeout(() => { etat.page = 1; charger() }, 350) })
watch(() => [etat.statut, etat.categorie, etat.tri, etat.miens], () => { etat.page = 1; charger() })
watch(() => etat.page, charger)
onMounted(() => {
  charger()
  chargerChiffres()
  api.getCategories().then((c) => { categories.value = c || [] }).catch(() => {})
  auteursEspace(api, store).then((e) => { equipe.value = e })
})

const gestes = gestesProjet(contexte)
async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } finally {
    const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
  }
}
const rafraichir = () => Promise.all([charger(), chargerChiffres()])
const publier = (p, oui) => pendant(p.id, async () => { if (await gestes.publier(p, oui)) await rafraichir() })
const supprimer = (p) => pendant(p.id, async () => { if (await gestes.supprimer(p)) await rafraichir() })

const naviguer = inject('naviguer')
function effacerFiltres() {
  etat.recherche = ''
  etat.categorie = ''
  etat.miens = false
}

const vide = computed(() => {
  if (etat.recherche || etat.categorie || etat.miens) return { icone: Search01Icon, titre: 'Aucun projet ne correspond', texte: 'Rien ne répond à cette recherche avec ces filtres.', effacer: true }
  if (etat.statut === 'attente') return { icone: Tick02Icon, titre: 'Rien à valider', texte: 'Les projets proposés par l\'équipe arrivent ici avant leur publication.' }
  if (etat.statut === 'publies') return { icone: Folder01Icon, titre: 'Aucun projet publié', texte: 'Un projet publié apparaît sur la carte publique de l\'espace.' }
  return { icone: Folder01Icon, titre: 'Aucun projet pour l\'instant', texte: 'Le premier projet de l\'espace apparaîtra sur sa carte publique.', creer: true }
})
</script>

<template>
  <Onglets id="contrib-tabs" v-model="etat.statut" :options="segments" etiquette="Filtrer les projets par état">
    <template #outils>
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <ChampRecherche id="contrib-search" v-model="etat.recherche" etiquette="Rechercher un projet par son nom ou sa description" indication="Rechercher un projet" class="sm:w-60" />
        <div class="flex gap-2">
          <Select v-model="categorie">
            <SelectTrigger id="contrib-filter-cat" aria-label="Filtrer par catégorie" class="h-10! min-w-0 flex-1 sm:w-52 sm:flex-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem :value="TOUTES">Toutes les catégories</SelectItem>
              <SelectItem v-for="c in categories" :key="c.category" :value="c.category">{{ nomCategorie(c) }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="etat.tri">
            <SelectTrigger id="contrib-sort" aria-label="Trier les projets" class="h-10! w-36 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="created_at:desc">Plus récents</SelectItem>
              <SelectItem value="created_at:asc">Plus anciens</SelectItem>
              <SelectItem value="project_name:asc">Nom de A à Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </template>

    <div v-if="!store.isAdmin" class="mb-4 flex items-center gap-2">
      <Checkbox id="contrib-mine-only" v-model="etat.miens" />
      <Label for="contrib-mine-only" class="font-normal">Seulement mes projets</Label>
    </div>

    <!-- Liste -->
    <div id="contrib-list-body" class="overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
      <EtatVide v-if="!chargement && !projets.length" :icone="vide.icone" :titre="vide.titre" :texte="vide.texte">
        <Button v-if="vide.effacer" variant="outline" @click="effacerFiltres">Effacer les filtres</Button>
        <Button v-else-if="vide.creer" as="a" :href="adresses.nouveau" @click="suivreLien($event, adresses.nouveau, { navigate: naviguer })">
          <Icone :icone="Add01Icon" /> Nouveau projet
        </Button>
      </EtatVide>
      <ul v-else-if="chargement && !projets.length" class="divide-y" aria-hidden="true">
        <li v-for="n in 6" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-6">
          <Skeleton class="size-14 shrink-0 rounded-2xl sm:w-20" />
          <div class="flex-1 space-y-2">
            <Skeleton class="h-4 w-2/5" />
            <Skeleton class="h-3 w-1/4" />
          </div>
          <Skeleton class="hidden h-5 w-20 rounded-full sm:block" />
        </li>
      </ul>
      <ul v-else :class="['divide-y transition-opacity', chargement ? 'opacity-60' : '']">
        <LigneProjet
          v-for="p in projets"
          :key="p.id"
          :projet="p"
          :categorie="parCategorie[p.category] || null"
          :equipe="equipe"
          :occupe="enCours.has(p.id)"
          @publier="publier(p, $event)"
          @supprimer="supprimer(p)"
        />
      </ul>
    </div>

    <PaginationListe id="contrib-pagination" v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-5" />
  </Onglets>
</template>
