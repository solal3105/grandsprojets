<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { Check, Clock, Eye, EyeOff, FolderOpen, ImageOff, MoreHorizontal, Pencil, Trash2 } from 'lucide-vue-next'
import { Badge } from '@console/components/ui/badge'
import { Button } from '@console/components/ui/button'
import { Checkbox } from '@console/components/ui/checkbox'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@console/components/ui/dropdown-menu'
import { Label } from '@console/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@console/components/ui/select'
import { Skeleton } from '@console/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@console/components/ui/table'
import ChampRecherche from '@console/components/ChampRecherche.vue'
import ChoixSegments from '@console/components/ChoixSegments.vue'
import EtatVide from '@console/components/EtatVide.vue'
import PaginationListe from '@console/components/PaginationListe.vue'
import { couleurCategorie, nomCategorie } from '@console/lib/categories.js'
import { ilYA } from '@console/lib/dates.js'
import { PAR_PAGE, etatListe } from './etat.js'
import { gestesProjet, peutModifier } from './projets.js'
import FicheProjet from './FicheProjet.vue'

/* La liste des projets de l'espace : filtre d'état (tous, à valider, publiés),
 * recherche, catégorie, tri, « mes projets » pour un contributeur, pages de
 * vingt. Publier se fait depuis la ligne, les autres gestes depuis son menu ;
 * la fiche s'ouvre en panneau au clic. Les repères des essais automatiques de
 * l'ancien écran (#contrib-*, .adm-list-item, data-action) sont gardés. */
const props = defineProps({ ficheInitiale: { type: Number, default: null } })
const contexte = inject('contexte')
const { store, api, router, toast, formatDate } = contexte

const etat = etatListe(store.city)
const projets = ref([])
const total = ref(0)
const comptes = ref({ attente: 0, publies: 0 })
const chargement = ref(true)
const categories = ref([])
const enCours = ref(new Set())
const fiche = ref(props.ficheInitiale)
// Une image de couverture introuvable laisse la place au repère « pas d'image »
const imagesAbsentes = ref(new Set())

const parCategorie = computed(() => Object.fromEntries(categories.value.map((c) => [c.category, c])))
const segments = computed(() => [
  { valeur: 'tous', libelle: 'Tous', compte: comptes.value.attente + comptes.value.publies, attrs: { 'data-status': '', class: 'adm-tab' } },
  { valeur: 'attente', libelle: 'À valider', icone: Clock, compte: comptes.value.attente, attrs: { 'data-status': 'pending', class: 'adm-tab' } },
  { valeur: 'publies', libelle: 'Publiés', icone: Check, compte: comptes.value.publies, attrs: { 'data-status': 'approved', class: 'adm-tab' } },
])
// Une liste de reka-ui n'accepte pas la valeur vide : « toutes » en tient lieu
const TOUTES = 'toutes'
const categorie = computed({
  get: () => etat.categorie || TOUTES,
  set: (v) => { etat.categorie = v === TOUTES ? '' : v },
})

let jeton = 0
async function charger() {
  const n = ++jeton
  chargement.value = true
  const [sortBy, sortDir] = etat.tri.split(':')
  const filtres = { search: etat.recherche, category: etat.categorie, mineOnly: etat.miens, sortBy, sortDir }
  const approved = { attente: false, publies: true }[etat.statut]
  const [liste, attente, publies] = await Promise.all([
    api.listContributions({ ...filtres, page: etat.page, pageSize: PAR_PAGE, approved }),
    api.listContributions({ ...filtres, page: 1, pageSize: 1, approved: false }),
    api.listContributions({ ...filtres, page: 1, pageSize: 1, approved: true }),
  ]).catch((e) => { toast(`La liste n'a pas pu se charger : ${e.message}`, 'error'); return [{ items: [], count: 0 }, { count: 0 }, { count: 0 }] })
  if (n !== jeton) return
  // Après une suppression, la dernière page peut être devenue vide
  if (!liste.items.length && etat.page > 1 && liste.count > 0) { etat.page = Math.ceil(liste.count / PAR_PAGE); return }
  projets.value = liste.items
  total.value = liste.count
  comptes.value = { attente: attente.count, publies: publies.count }
  chargement.value = false
}

let minuterie
watch(() => etat.recherche, () => { clearTimeout(minuterie); minuterie = setTimeout(() => { etat.page = 1; charger() }, 350) })
watch(() => [etat.statut, etat.categorie, etat.tri, etat.miens], () => { etat.page = 1; charger() })
watch(() => etat.page, charger)
onMounted(() => {
  charger()
  api.getCategories().then((c) => { categories.value = c || [] }).catch(() => {})
})

const gestes = gestesProjet(contexte)
async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } finally {
    const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
  }
}
const publier = (p, oui) => pendant(p.id, async () => { if (await gestes.publier(p, oui)) await charger() })
const supprimer = (p) => pendant(p.id, async () => { if (await gestes.supprimer(p)) await charger() })
const modifier = (p) => router.navigate(`/admin/contributions/modifier/${p.id}/`)
const nom = (p) => p.project_name || 'Sans nom'
const date = (p) => `${p.approved ? 'Ajouté' : 'Proposé'} ${ilYA(p.created_at, formatDate)}`

const vide = computed(() => {
  if (etat.recherche || etat.categorie) return { titre: 'Aucun projet ne correspond', texte: 'Changez la recherche ou la catégorie pour élargir la liste.' }
  if (etat.statut === 'attente') return { titre: 'Aucun projet à valider', texte: 'Les projets proposés par les contributeurs apparaîtront ici avant leur publication.' }
  if (etat.statut === 'publies') return { titre: 'Aucun projet publié', texte: 'Un projet publié apparaît sur la carte de l\'espace.' }
  return { titre: 'Aucun projet pour l\'instant', texte: 'Créez le premier projet de l\'espace avec le bouton Nouveau projet.' }
})
</script>

<template>
  <div>
    <!-- Filtres -->
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div id="contrib-tabs" class="max-w-full">
        <ChoixSegments v-model="etat.statut" :options="segments" etiquette="Filtrer les projets par état" />
      </div>
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <ChampRecherche id="contrib-search" v-model="etat.recherche" etiquette="Rechercher un projet par son nom ou sa description" indication="Rechercher un projet" class="sm:w-64" />
        <div class="flex gap-2">
          <Select v-model="categorie">
            <SelectTrigger id="contrib-filter-cat" aria-label="Filtrer par catégorie" class="min-w-0 flex-1 sm:w-48 sm:flex-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem :value="TOUTES">Toutes les catégories</SelectItem>
              <SelectItem v-for="c in categories" :key="c.category" :value="c.category">{{ nomCategorie(c) }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="etat.tri">
            <SelectTrigger id="contrib-sort" aria-label="Trier les projets" class="w-36 shrink-0">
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
    <div id="contrib-list-body" class="mt-4 overflow-hidden rounded-lg border" :aria-busy="chargement">
      <EtatVide v-if="!chargement && !projets.length" :icone="FolderOpen" :titre="vide.titre" :texte="vide.texte" />
      <Table v-else :class="chargement && projets.length ? 'opacity-60 transition-opacity' : 'transition-opacity'">
        <TableHeader class="hidden sm:table-header-group">
          <TableRow class="hover:bg-transparent">
            <TableHead class="pl-4">Projet</TableHead>
            <TableHead class="hidden md:table-cell">Catégorie</TableHead>
            <TableHead class="hidden sm:table-cell">État</TableHead>
            <TableHead class="hidden lg:table-cell">Date</TableHead>
            <TableHead class="w-px pr-4"><span class="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="chargement && !projets.length">
            <TableRow v-for="n in 6" :key="n" class="adm-skeleton">
              <TableCell class="py-3 pl-4">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-10 shrink-0" />
                  <Skeleton class="h-4 w-48" />
                </div>
              </TableCell>
              <TableCell class="hidden md:table-cell"><Skeleton class="h-4 w-24" /></TableCell>
              <TableCell class="hidden sm:table-cell"><Skeleton class="h-5 w-16" /></TableCell>
              <TableCell class="hidden lg:table-cell"><Skeleton class="h-4 w-28" /></TableCell>
              <TableCell class="pr-4" />
            </TableRow>
          </template>
          <template v-else>
          <TableRow
            v-for="p in projets"
            :key="p.id"
            :data-id="p.id"
            :class="['adm-list-item cursor-pointer', p.approved ? '' : 'adm-list-item--pending']"
            @click="fiche = p.id"
          >
            <TableCell class="py-3 pl-4">
              <div class="flex items-center gap-3">
                <img v-if="p.cover_url && !imagesAbsentes.has(p.id)" :src="p.cover_url" alt="" loading="lazy" class="size-10 shrink-0 rounded-md border object-cover" @error="imagesAbsentes = new Set(imagesAbsentes).add(p.id)">
                <div v-else class="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground" title="Pas d'image de couverture">
                  <ImageOff class="size-4" aria-hidden="true" />
                </div>
                <div class="min-w-0">
                  <button type="button" class="adm-list-item__name line-clamp-2 text-left font-medium outline-none hover:underline focus-visible:underline" @click.stop="fiche = p.id">
                    {{ nom(p) }}
                  </button>
                  <!-- Sur téléphone, les colonnes masquées passent sous le nom -->
                  <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground sm:hidden">
                    <Badge v-if="p.approved" variant="success"><Check aria-hidden="true" /> Publié</Badge>
                    <Badge v-else variant="warning"><Clock aria-hidden="true" /> À valider</Badge>
                    <span>{{ nomCategorie(parCategorie[p.category] || p.category) }}</span>
                  </div>
                </div>
              </div>
            </TableCell>
            <TableCell class="hidden md:table-cell">
              <span class="inline-flex items-center gap-2 whitespace-nowrap">
                <span class="size-2 shrink-0 rounded-full bg-muted-foreground" :style="couleurCategorie(parCategorie[p.category]) ? { background: couleurCategorie(parCategorie[p.category]) } : null" />
                {{ nomCategorie(parCategorie[p.category] || p.category) }}
              </span>
            </TableCell>
            <TableCell class="hidden sm:table-cell">
              <Badge v-if="p.approved" variant="success" class="adm-badge adm-badge--success"><Check aria-hidden="true" /> Publié</Badge>
              <Badge v-else variant="warning" class="adm-badge adm-badge--warning"><Clock aria-hidden="true" /> À valider</Badge>
            </TableCell>
            <TableCell class="hidden whitespace-nowrap text-muted-foreground lg:table-cell">{{ date(p) }}</TableCell>
            <TableCell class="pr-4" @click.stop>
              <div class="flex items-center justify-end gap-1">
                <Button v-if="store.isAdmin && !p.approved" variant="outline" size="sm" data-action="approve" :data-id="p.id" :disabled="enCours.has(p.id)" @click="publier(p, true)">
                  <Check /> Publier
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="icon-sm" :disabled="enCours.has(p.id)" :aria-label="`Actions du projet ${nom(p)}`">
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" class="w-48">
                    <DropdownMenuItem data-action="detail" :data-id="p.id" @select="fiche = p.id"><Eye /> Voir la fiche</DropdownMenuItem>
                    <DropdownMenuItem v-if="peutModifier(store, p)" data-action="edit" :data-id="p.id" @select="modifier(p)"><Pencil /> Modifier</DropdownMenuItem>
                    <DropdownMenuItem v-if="store.isAdmin && p.approved" data-action="unapprove" :data-id="p.id" @select="publier(p, false)"><EyeOff /> Retirer de la carte</DropdownMenuItem>
                    <template v-if="peutModifier(store, p)">
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" data-action="delete" :data-id="p.id" @select="supprimer(p)"><Trash2 /> Supprimer</DropdownMenuItem>
                    </template>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <PaginationListe id="contrib-pagination" v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-4" />

    <FicheProjet v-model="fiche" :categories="categories" @modifie="charger" />
  </div>
</template>
