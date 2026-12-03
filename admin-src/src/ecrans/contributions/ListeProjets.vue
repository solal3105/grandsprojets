<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { Calendar03Icon, CheckmarkBadge01Icon, Clock01Icon, Folder01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import ChampRecherche from '@/components/ChampRecherche.vue'
import ChiffreCle from '@/components/ChiffreCle.vue'
import ChoixSegments from '@/components/ChoixSegments.vue'
import EtatVide from '@/components/EtatVide.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { nomCategorie } from '@/lib/categories.js'
import { PAR_PAGE, etatListe } from './etat.js'
import { auteursEspace, gestesProjet } from './projets.js'
import FileAValider from './FileAValider.vue'
import LigneProjet from './LigneProjet.vue'

/* La liste des projets de l'espace. En tête, trois chiffres clés et, pour un
 * administrateur, la file des projets à valider. Puis la liste : filtre
 * d'état, recherche, catégorie, tri, « mes projets » pour un contributeur,
 * pages de vingt. Les repères des essais de l'ancien écran (#contrib-*) sont
 * gardés. */
const contexte = inject('contexte')
const { store, api, toast } = contexte

const etat = etatListe(store.city)
const projets = ref([])
const total = ref(0)
const chargement = ref(true)
const categories = ref([])
const equipe = ref(null)
const enCours = ref(new Set())
// Les chiffres de l'espace, sans filtre : à valider (et les plus récents), publiés, du mois
const chiffres = ref({ attente: null, publies: null, mois: null, file: [] })
// Les comptes des onglets, avec la recherche et la catégorie choisies
const comptesFiltres = ref(null)

const parCategorie = computed(() => Object.fromEntries(categories.value.map((c) => [c.category, c])))
const filtree = computed(() => !!(etat.recherche || etat.categorie || etat.miens))
const comptes = computed(() => comptesFiltres.value || { attente: chiffres.value.attente ?? 0, publies: chiffres.value.publies ?? 0 })
const segments = computed(() => [
  { valeur: 'tous', libelle: 'Tous', compte: comptes.value.attente + comptes.value.publies, attrs: { 'data-status': '', class: 'adm-tab' } },
  { valeur: 'attente', libelle: 'À valider', icone: Clock01Icon, compte: comptes.value.attente, attrs: { 'data-status': 'pending', class: 'adm-tab' } },
  { valeur: 'publies', libelle: 'Publiés', icone: Tick02Icon, compte: comptes.value.publies, attrs: { 'data-status': 'approved', class: 'adm-tab' } },
])
// Une liste de reka-ui n'accepte pas la valeur vide : « toutes » en tient lieu
const TOUTES = 'toutes'
const categorie = computed({
  get: () => etat.categorie || TOUTES,
  set: (v) => { etat.categorie = v === TOUTES ? '' : v },
})

const debutDuMois = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString() }
async function chargerChiffres() {
  try {
    const [attente, publies, mois] = await Promise.all([
      api.listContributions({ page: 1, pageSize: 3, approved: false }),
      api.listContributions({ page: 1, pageSize: 1, approved: true }),
      api.listContributions({ page: 1, pageSize: 1, createdAfter: debutDuMois() }),
    ])
    chiffres.value = { attente: attente.count, publies: publies.count, mois: mois.count, file: attente.items }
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

const liste = ref(null)
function voirAValider() {
  etat.statut = 'attente'
  liste.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const vide = computed(() => {
  if (etat.recherche || etat.categorie) return { titre: 'Aucun projet ne correspond', texte: 'Changez la recherche ou la catégorie pour élargir la liste.' }
  if (etat.statut === 'attente') return { titre: 'Aucun projet à valider', texte: 'Les projets proposés par l\'équipe apparaîtront ici avant leur publication.' }
  if (etat.statut === 'publies') return { titre: 'Aucun projet publié', texte: 'Un projet publié apparaît sur la carte de l\'espace.' }
  return { titre: 'Aucun projet pour l\'instant', texte: 'Créez le premier projet de l\'espace avec le bouton Nouveau projet.' }
})
</script>

<template>
  <div>
    <!-- Chiffres clés -->
    <div class="grid grid-cols-3 gap-3 sm:gap-4">
      <ChiffreCle
        :icone="Clock01Icon"
        :valeur="chiffres.attente"
        :libelle="store.isAdmin ? (chiffres.attente === 1 ? 'projet à valider' : 'projets à valider') : 'en attente de relecture'"
        :ton="chiffres.attente ? 'attention' : 'neutre'"
        cliquable
        :actif="etat.statut === 'attente'"
        :rang="0"
        @choisir="voirAValider"
      />
      <ChiffreCle :icone="CheckmarkBadge01Icon" :valeur="chiffres.publies" :libelle="chiffres.publies === 1 ? 'projet publié' : 'projets publiés'" ton="succes" :rang="1" />
      <ChiffreCle :icone="Calendar03Icon" :valeur="chiffres.mois" :libelle="chiffres.mois === 1 ? 'proposé ce mois-ci' : 'proposés ce mois-ci'" :rang="2" />
    </div>

    <!-- La file des projets à valider -->
    <FileAValider
      v-if="store.isAdmin && chiffres.file.length"
      :projets="chiffres.file"
      :total="chiffres.attente"
      :par-categorie="parCategorie"
      :equipe="equipe"
      :en-cours="enCours"
      @publier="publier($event, true)"
      @tout-voir="voirAValider"
    />

    <!-- Filtres -->
    <section ref="liste" aria-label="Tous les projets" class="mt-12 scroll-mt-6">
      <h2 class="font-heading text-xl font-semibold tracking-tight">Tous les projets</h2>
      <div class="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div id="contrib-tabs" class="max-w-full">
          <ChoixSegments v-model="etat.statut" :options="segments" etiquette="Filtrer les projets par état" />
        </div>
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <ChampRecherche id="contrib-search" v-model="etat.recherche" etiquette="Rechercher un projet par son nom ou sa description" indication="Rechercher un projet" class="sm:w-64" />
          <div class="flex gap-2">
            <Select v-model="categorie">
              <SelectTrigger id="contrib-filter-cat" aria-label="Filtrer par catégorie" class="h-10! min-w-0 flex-1 sm:w-48 sm:flex-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="TOUTES">Toutes les catégories</SelectItem>
                <SelectItem v-for="c in categories" :key="c.category" :value="c.category">{{ nomCategorie(c) }}</SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="etat.tri">
              <SelectTrigger id="contrib-sort" aria-label="Trier les projets" class="h-10! w-40 shrink-0">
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
      </div>
      <div v-if="!store.isAdmin" class="mt-3 flex items-center gap-2">
        <Checkbox id="contrib-mine-only" v-model="etat.miens" />
        <Label for="contrib-mine-only" class="font-normal">Seulement mes projets</Label>
      </div>

      <!-- Liste -->
      <div id="contrib-list-body" class="mt-5 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
        <EtatVide v-if="!chargement && !projets.length" :icone="Folder01Icon" :titre="vide.titre" :texte="vide.texte" />
        <ul v-else-if="chargement && !projets.length" class="divide-y" aria-hidden="true">
          <li v-for="n in 6" :key="n" class="adm-skeleton flex items-center gap-4 px-4 py-4 sm:px-6">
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
    </section>
  </div>
</template>
