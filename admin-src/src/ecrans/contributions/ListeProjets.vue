<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { Add01Icon, Alert02Icon, Clock01Icon, Folder01Icon, LeftToRightListBulletIcon, MapsIcon, RefreshIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { PAR_PAGE, etatListe } from './etat.js'
import { auteursEspace } from '@/lib/espace.js'
import { gestesProjet } from './projets.js'
import { adresses } from './adresses.js'
import CarteProjets from './CarteProjets.vue'
import FiltreCategories from './FiltreCategories.vue'
import LigneProjet from './LigneProjet.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'

/* Les projets de l'espace, en liste à côté de leur carte : onglets par état
 * (avec leur nombre), recherche, tri, catégories en pastilles avec le nombre
 * de projets de chacune, « mes projets » pour un contributeur, pages de
 * vingt. La carte montre tous les projets de l'onglet et des filtres ; survoler l'une éclaire
 * l'autre. Sur un écran étroit, on bascule entre la liste et la carte. */
const router = useRouter()

const etat = etatListe(store.city)
const projets = ref([])
const total = ref(0)
const chargement = ref(true)
// La lecture de la liste a échoué : on le dit, plutôt qu'un espace sans projet
const erreur = ref('')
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
// Le nombre de projets de chaque catégorie dans l'onglet ouvert, avec la recherche
const repartition = ref(null)
// Tous les projets de l'onglet et des filtres, sans la pagination de la liste ;
// tant qu'ils ne sont pas lus (ou que leur lecture a échoué), la carte ne dit aucun nombre
const projetsCarte = ref([])
const carteLue = ref(false)
// Les nombres de l'onglet sans la catégorie choisie : ceux de la pastille « Toutes »
const chiffresOnglet = ref({ attente: null, publies: null })
const totalOnglet = computed(() => {
  const c = chiffresOnglet.value
  if (c.attente == null) return null
  return { tous: c.attente + c.publies, attente: c.attente, publies: c.publies }[etat.statut]
})

// Liste et carte côte à côte sur un grand écran ; sinon l'une ou l'autre
const large = useMediaQuery('(min-width: 1280px)')
const affichage = ref('liste')
const survol = ref(null)
const surCarte = computed(() => projetsCarte.value.map((p) => ({
  id: p.id,
  nom: p.project_name || 'Sans nom',
  categorie: parCategorie.value[p.category] || null,
  publie: !!p.approved,
  trace: p.geojson_url,
})))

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

let jetonRepartition = 0
async function chargerRepartition() {
  const n = ++jetonRepartition
  const approved = { attente: false, publies: true }[etat.statut]
  const filtres = { search: etat.recherche, mineOnly: etat.miens, page: 1, pageSize: 1, approved }
  try {
    const [attente, publies, ...parCat] = await Promise.all([
      api.listContributions({ ...filtres, approved: false }),
      api.listContributions({ ...filtres, approved: true }),
      ...categories.value.map((c) => api.listContributions({ ...filtres, category: c.category })),
    ])
    if (n !== jetonRepartition) return
    chiffresOnglet.value = { attente: attente.count, publies: publies.count }
    repartition.value = Object.fromEntries(categories.value.map((c, i) => [c.category, parCat[i].count]))
  } catch (e) {
    console.warn('[administration] répartition des projets', e)
  }
}

/* La carte montre tous les projets de l'onglet ouvert, de la catégorie et de
 * la recherche, quelle que soit la page de la liste : une carte découpée en
 * pages de vingt ne dirait rien du territoire. Lus par paquets, la base
 * plafonnant chaque réponse. */
const PAQUET = 500
let jetonCarte = 0
async function chargerCarte() {
  const n = ++jetonCarte
  const approved = { attente: false, publies: true }[etat.statut]
  const filtres = { search: etat.recherche, category: etat.categorie, mineOnly: etat.miens, approved, pageSize: PAQUET }
  try {
    const tous = []
    for (let page = 1; ; page++) {
      const { items, count } = await api.listContributions({ ...filtres, page })
      if (n !== jetonCarte) return
      tous.push(...items)
      if (!items.length || tous.length >= count) break
    }
    projetsCarte.value = tous
    carteLue.value = true
  } catch (e) {
    if (n !== jetonCarte) return
    console.warn('[administration] projets de la carte', e)
    projetsCarte.value = []
    carteLue.value = false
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
    erreur.value = ''
  } catch (e) {
    if (n !== jeton) return
    console.warn('[administration] liste des projets', e)
    erreur.value = e.message
    projets.value = []
    total.value = 0
  }
  chargement.value = false
}

let minuterie
watch(() => etat.recherche, () => { clearTimeout(minuterie); minuterie = setTimeout(() => { etat.page = 1; charger(); chargerCarte(); chargerRepartition() }, 350) })
watch(() => [etat.statut, etat.miens], chargerRepartition)
watch(() => [etat.statut, etat.categorie, etat.tri, etat.miens], () => { etat.page = 1; charger() })
watch(() => [etat.statut, etat.categorie, etat.miens], chargerCarte)
watch(() => etat.page, charger)
// Tout ce que la page lit ; « Réessayer », après une lecture en échec, le relit
function lireTout() {
  charger()
  chargerCarte()
  chargerChiffres()
  api.getCategories().then((c) => { categories.value = c || []; chargerRepartition() }).catch(() => {})
}
onMounted(() => {
  lireTout()
  auteursEspace().then((e) => { equipe.value = e })
})


async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } finally {
    const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
  }
}
const rafraichir = () => Promise.all([charger(), chargerCarte(), chargerChiffres(), chargerRepartition()])
const publier = (p, oui) => pendant(p.id, async () => { if (await gestesProjet.publier(p, oui)) await rafraichir() })
const supprimer = (p) => pendant(p.id, async () => { if (await gestesProjet.supprimer(p)) await rafraichir() })

const ouvrir = (id) => router.push(adresses.projet(id))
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
      <div class="flex flex-wrap gap-2 sm:flex-nowrap">
        <ChampRecherche id="contrib-search" v-model="etat.recherche" etiquette="Rechercher un projet par son nom ou sa description" indication="Rechercher un projet" class="min-w-0 basis-full sm:w-64 sm:basis-auto" />
        <Select v-model="etat.tri">
          <SelectTrigger id="contrib-sort" aria-label="Trier les projets" class="h-10! min-w-0 flex-1 sm:w-36 sm:flex-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="created_at:desc">Plus récents</SelectItem>
            <SelectItem value="created_at:asc">Plus anciens</SelectItem>
            <SelectItem value="project_name:asc">Nom de A à Z</SelectItem>
          </SelectContent>
        </Select>
        <ToggleGroup v-if="!large" v-model="affichage" type="single" :spacing="1" class="h-10 shrink-0 rounded-full bg-muted p-1" aria-label="Afficher les projets en liste ou sur la carte">
          <ToggleGroupItem value="liste" class="h-8 rounded-full px-3 data-[state=on]:bg-background data-[state=on]:shadow-sm" aria-label="En liste"><Icone :icone="LeftToRightListBulletIcon" /></ToggleGroupItem>
          <ToggleGroupItem value="carte" class="h-8 rounded-full px-3 data-[state=on]:bg-background data-[state=on]:shadow-sm" aria-label="Sur la carte" data-affichage="carte"><Icone :icone="MapsIcon" /></ToggleGroupItem>
        </ToggleGroup>
      </div>
    </template>

    <FiltreCategories v-if="categories.length" v-model="etat.categorie" :categories="categories" :comptes="repartition" :total="totalOnglet" class="mb-4" />

    <div v-if="!store.isAdmin" class="mb-4 flex items-center gap-2">
      <Checkbox id="contrib-mine-only" v-model="etat.miens" />
      <Label for="contrib-mine-only" class="font-normal">Seulement mes projets</Label>
    </div>

    <div class="gap-6 xl:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:items-start">
      <div class="min-w-0">
        <!-- Liste -->
        <div v-if="large || affichage === 'liste'" id="contrib-list-body" class="overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
          <EtatVide v-if="!chargement && erreur" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreur}.`">
            <Button variant="outline" @click="lireTout"><Icone :icone="RefreshIcon" /> Réessayer</Button>
          </EtatVide>
          <EtatVide v-else-if="!chargement && !projets.length" :icone="vide.icone" :titre="vide.titre" :texte="vide.texte">
            <Button v-if="vide.effacer" variant="outline" @click="effacerFiltres">Effacer les filtres</Button>
            <Button v-else-if="vide.creer" as-child>
              <RouterLink :to="adresses.nouveau"><Icone :icone="Add01Icon" /> Nouveau projet</RouterLink>
            </Button>
          </EtatVide>
          <ul v-else-if="chargement && !projets.length" class="divide-y" aria-hidden="true">
            <li v-for="n in 6" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-5">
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
              :eclaire="survol === p.id"
              @survol="survol = $event ? p.id : (survol === p.id ? null : survol)"
              @publier="publier(p, $event)"
              @supprimer="supprimer(p)"
            />
          </ul>
        </div>
        <CarteProjets v-else v-model:survol="survol" :projets="surCarte" :lus="carteLue" class="h-[68dvh] min-h-96" @ouvrir="ouvrir" />

        <PaginationListe id="contrib-pagination" v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-5" />
      </div>

      <CarteProjets v-if="large" v-model:survol="survol" :projets="surCarte" :lus="carteLue" class="sticky top-6 h-[calc(100dvh-19rem)] min-h-[30rem]" @ouvrir="ouvrir" />
    </div>
  </Onglets>
</template>
