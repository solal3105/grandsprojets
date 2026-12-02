<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { Check, Clock, Eye, EyeOff, FolderOpen, ImageOff, Trash2 } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import EtatVide from '@console/ui/EtatVide.vue'
import Pagination from '@console/ui/Pagination.vue'
import Pastille from '@console/ui/Pastille.vue'
import Recherche from '@console/ui/Recherche.vue'
import Segments from '@console/ui/Segments.vue'
import Selecteur from '@console/ui/Selecteur.vue'
import { bloc, boutonIcone } from '@console/ui/classes.js'
import { couleurCategorie, nomCategorie } from '@console/lib/categories.js'
import { ilYA } from '@console/lib/dates.js'
import { PAR_PAGE, etatListe } from './etat.js'
import { gestesProjet, peutModifier } from './projets.js'
import FicheProjet from './FicheProjet.vue'

/* La liste des projets de l'espace : filtre d'état (tous, à valider, publiés),
 * recherche, catégorie, tri, « mes projets » pour un contributeur, pages de
 * vingt. Publier, retirer et supprimer se font depuis la ligne ; la fiche
 * s'ouvre en panneau au clic. Les repères des essais automatiques de
 * l'ancien écran (#contrib-*, .adm-list-item, data-action) sont gardés. */
const props = defineProps({ ficheInitiale: { type: Number, default: null } })
const { store, api, toast, formatDate } = inject('contexte')

const etat = etatListe(store.city)
const projets = ref([])
const total = ref(0)
const comptes = ref({ attente: 0, publies: 0 })
const chargement = ref(true)
const categories = ref([])
const enCours = ref(new Set())
const fiche = ref(props.ficheInitiale)

const parCategorie = computed(() => Object.fromEntries(categories.value.map((c) => [c.category, c])))
const segments = computed(() => [
  { valeur: 'tous', libelle: 'Tous', compte: comptes.value.attente + comptes.value.publies, attrs: { 'data-status': '', class: 'adm-tab' } },
  { valeur: 'attente', libelle: 'À valider', icone: Clock, compte: comptes.value.attente, attrs: { 'data-status': 'pending', class: 'adm-tab' } },
  { valeur: 'publies', libelle: 'Publiés', icone: Check, compte: comptes.value.publies, attrs: { 'data-status': 'approved', class: 'adm-tab' } },
])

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

const gestes = gestesProjet(inject('contexte'))
async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } finally {
    const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
  }
}
const publier = (p, oui) => pendant(p.id, async () => { if (await gestes.publier(p, oui)) await charger() })
const supprimer = (p) => pendant(p.id, async () => { if (await gestes.supprimer(p)) await charger() })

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
        <Segments v-model="etat.statut" :options="segments" etiquette="Filtrer les projets par état" />
      </div>
      <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <Recherche id="contrib-search" v-model="etat.recherche" etiquette="Rechercher un projet par son nom ou sa description" indication="Rechercher un projet" />
        <div class="flex gap-2">
          <Selecteur id="contrib-filter-cat" v-model="etat.categorie" etiquette="Filtrer par catégorie" class="min-w-0 flex-1 sm:flex-none">
            <option value="">Toutes les catégories</option>
            <option v-for="c in categories" :key="c.category" :value="c.category">{{ nomCategorie(c) }}</option>
          </Selecteur>
          <Selecteur id="contrib-sort" v-model="etat.tri" etiquette="Trier les projets" class="shrink-0">
            <option value="created_at:desc">Plus récents</option>
            <option value="created_at:asc">Plus anciens</option>
            <option value="project_name:asc">Nom de A à Z</option>
          </Selecteur>
        </div>
      </div>
    </div>
    <label v-if="!store.isAdmin" class="mt-3 inline-flex cursor-pointer items-center gap-2 text-[14px] text-ink-soft dark:text-white/70">
      <input id="contrib-mine-only" v-model="etat.miens" type="checkbox" class="h-4 w-4 rounded border-black/20 accent-ink dark:accent-white">
      Seulement mes projets
    </label>

    <!-- Liste -->
    <div id="contrib-list-body" :class="[bloc, 'mt-4']" :aria-busy="chargement">
      <template v-if="chargement && !projets.length">
        <div v-for="n in 5" :key="n" class="adm-skeleton flex items-center gap-4 border-b border-line px-4 py-4 last:border-0 dark:border-white/[0.06] sm:px-5">
          <div class="h-14 w-14 animate-pulse rounded-xl bg-black/[0.06] dark:bg-white/10" />
          <div class="flex-1 space-y-2">
            <div class="h-3.5 w-1/2 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" />
            <div class="h-3 w-1/3 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.06]" />
          </div>
        </div>
      </template>

      <EtatVide v-else-if="!projets.length" :icone="FolderOpen" :titre="vide.titre" :texte="vide.texte" />

      <ul v-else :class="['divide-y divide-line transition-opacity duration-200 dark:divide-white/[0.06]', chargement ? 'opacity-60' : '']">
        <li
          v-for="p in projets"
          :key="p.id"
          :data-id="p.id"
          :class="['adm-list-item group flex cursor-pointer flex-col gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-paper dark:hover:bg-white/[0.03] sm:flex-row sm:items-center sm:gap-4 sm:px-5', p.approved ? '' : 'adm-list-item--pending']"
          @click="fiche = p.id"
        >
          <div class="flex min-w-0 flex-1 items-center gap-4">
            <img v-if="p.cover_url" :src="p.cover_url" alt="" loading="lazy" class="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-inset ring-black/5">
            <div v-else class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-paper text-ink-muted ring-1 ring-inset ring-black/[0.06] dark:bg-white/[0.05] dark:text-white/50 dark:ring-white/10" title="Pas d'image de couverture">
              <ImageOff class="h-5 w-5" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <button type="button" class="adm-list-item__name block max-w-full truncate text-left text-[15px] font-medium text-ink outline-none focus-visible:underline dark:text-white" @click.stop="fiche = p.id">
                {{ p.project_name || 'Sans nom' }}
              </button>
              <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-ink-muted dark:text-white/60">
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-2 w-2 shrink-0 rounded-full bg-ink-muted" :style="couleurCategorie(parCategorie[p.category]) ? { background: couleurCategorie(parCategorie[p.category]) } : null" />
                  {{ nomCategorie(parCategorie[p.category] || p.category) }}
                </span>
                <span>{{ p.approved ? 'Ajouté' : 'Proposé' }} {{ ilYA(p.created_at, formatDate) }}</span>
                <Pastille v-if="p.approved" ton="valide" class="adm-badge adm-badge--success"><Check class="h-3 w-3" aria-hidden="true" /> Publié</Pastille>
                <Pastille v-else ton="alerte" class="adm-badge adm-badge--warning"><Clock class="h-3 w-3" aria-hidden="true" /> À valider</Pastille>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 pl-[72px] sm:pl-0" @click.stop>
            <Bouton v-if="store.isAdmin && !p.approved" variante="contour" taille="xs" data-action="approve" :data-id="p.id" :disabled="enCours.has(p.id)" @click="publier(p, true)">
              <Check class="h-3.5 w-3.5" aria-hidden="true" /> Publier
            </Bouton>
            <button v-if="store.isAdmin && p.approved" type="button" :class="boutonIcone" data-action="unapprove" :data-id="p.id" :disabled="enCours.has(p.id)" :aria-label="`Retirer de la carte le projet ${p.project_name || ''}`" title="Retirer de la carte" @click="publier(p, false)">
              <EyeOff class="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" :class="boutonIcone" data-action="detail" :data-id="p.id" :aria-label="`Voir le projet ${p.project_name || ''}`" title="Voir le projet" @click="fiche = p.id">
              <Eye class="h-4 w-4" aria-hidden="true" />
            </button>
            <button v-if="peutModifier(store, p)" type="button" :class="[boutonIcone, 'hover:!bg-primary-light hover:!text-primary-ink dark:hover:!bg-red-400/10 dark:hover:!text-red-300']" data-action="delete" :data-id="p.id" :disabled="enCours.has(p.id)" :aria-label="`Supprimer le projet ${p.project_name || ''}`" title="Supprimer le projet" @click="supprimer(p)">
              <Trash2 class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      </ul>
    </div>

    <Pagination id="contrib-pagination" v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-4" />

    <FicheProjet v-model="fiche" :categories="categories" @modifie="charger" />
  </div>
</template>
