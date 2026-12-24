<script setup>
import { computed, inject, nextTick, reactive, ref, watch } from 'vue'
import { Alert02Icon, InboxIcon, LeftToRightListBulletIcon, MapsIcon, RefreshIcon, Search01Icon, TaskDone01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { chiffres as calculer, filtrer } from './apercu.js'
import { EXPORT_MAX, telechargerTableur } from './export.js'
import { FILES } from './referentiel.js'
import CarteSignalements from './CarteSignalements.vue'
import FicheSignalement from './FicheSignalement.vue'
import FiltreCategories from './FiltreCategories.vue'
import LigneSignalement from './LigneSignalement.vue'
import SyntheseFiles from './SyntheseFiles.vue'
import { premierAtteignable, rendreFocus } from '@/lib/focus.js'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* La file des signalements confirmés par leurs auteurs. En haut, les quatre
 * files en grandes cartes (À traiter, En cours, Clos, Tous) avec leur nombre
 * pour la recherche et les catégories choisies ; dessous, les catégories en
 * pastilles et la recherche ; puis la liste et la carte côte à côte (l'une ou
 * l'autre sur téléphone). Un signalement s'ouvre en panneau, depuis sa ligne
 * ou son point. Les dépôts que l'habitant n'a pas confirmés par courriel n'y
 * paraissent jamais. */
const referentiel = inject('referentiel')
const apercu = inject('apercu')
const relireApercu = inject('relireApercu')

const PAR_PAGE = 20
const etat = reactive({ file: 'a-traiter', recherche: '', categories: [], page: 1 })
const vue = ref('liste')
const lignes = ref([])
const total = ref(0)
const comptes = ref({})
const chargement = ref(true)
const erreur = ref('')
const ouvert = ref(null)
const liste = ref(null)
const survol = ref(null)
const exportEnCours = ref(false)

const fileCourante = computed(() => FILES.find((f) => f.valeur === etat.file))
const chiffres = computed(() => (apercu.lu && !apercu.erreur ? calculer(apercu.lignes, { alerte: apercu.alerte }) : null))
const dansLaFile = computed(() => filtrer(apercu.lignes, { file: etat.file }))
// Pas de nombre tant que l'aperçu n'est pas lu : une catégorie en attente n'est pas une catégorie vide
const nombresParCategorie = computed(() => {
  if (!apercu.lu || apercu.erreur) return null
  const n = {}
  for (const s of dansLaFile.value) n[s.category_key] = (n[s.category_key] || 0) + 1
  return n
})
const surLaCarte = computed(() => filtrer(apercu.lignes, { file: etat.file, categories: etat.categories }))
const filtre = computed(() => !!etat.recherche.trim() || etat.categories.length > 0)

let jeton = 0
async function charger() {
  const n = ++jeton
  chargement.value = true
  try {
    const recherche = etat.recherche.trim()
    const categoryKeys = etat.categories.length ? [...etat.categories] : null
    const [page, ...nombres] = await Promise.all([
      api.listParticiperSignalements({ statutKeys: fileCourante.value.statuts, categoryKeys, page: etat.page, pageSize: PAR_PAGE, search: recherche }),
      ...FILES.map((f) => api.listParticiperSignalements({ statutKeys: f.statuts, categoryKeys, page: 1, pageSize: 1, search: recherche }).then((r) => r.total).catch(() => null)),
    ])
    if (n !== jeton) return
    lignes.value = page.rows
    total.value = page.total
    comptes.value = Object.fromEntries(FILES.map((f, i) => [f.valeur, nombres[i]]))
    erreur.value = ''
  } catch (e) {
    // Une file illisible n'est pas une file vide : on le dit
    console.error('[administration] signalements', e)
    if (n === jeton) erreur.value = e.message
  } finally {
    if (n === jeton) chargement.value = false
  }
}
charger()

let attente = null
watch(() => etat.recherche, () => { clearTimeout(attente); attente = setTimeout(() => { etat.page = 1; charger() }, 250) })
watch(() => [etat.file, etat.categories.join()], () => { etat.page = 1; charger() })
watch(() => etat.page, (p, avant) => { if (p !== avant) charger() })

/** Un point de la carte : le signalement complet est relu pour sa fiche. */
async function ouvrirDepuisCarte(id) {
  try {
    const s = await api.getParticiperSignalement(id)
    if (s) ouvert.value = s
    else toast('Ce signalement n\'existe plus.', 'warning')
  } catch (e) {
    toast(`Le signalement ne s'est pas ouvert : ${e.message}`, 'error')
  }
}

/* Un signalement a changé (statut, publication) ou disparu : la file et la carte
 * suivent. Le panneau ne suit que s'il montre ce signalement : une réponse
 * arrivée en retard n'ouvre ni ne ferme jamais la fiche d'un autre. */
function misAJour(ligne) {
  if (ligne && ouvert.value?.id === ligne.id) ouvert.value = ligne
  charger()
  relireApercu()
}
/* La fiche se referme sur la ligne qui l'a ouverte. Si celle-ci a quitté la
 * file (supprimée, ou passée dans une autre file avec son nouveau statut), le
 * focus va à la ligne qui a pris sa place, sinon à la première. */
function rendreALaFile(rang) {
  const restantes = liste.value?.$el.querySelectorAll('[data-id]') || []
  rendreFocus(premierAtteignable(restantes[Math.max(0, Math.min(rang, restantes.length - 1))]))
}
function fermer() {
  if (!lignes.value.some((s) => s.id === ouvert.value?.id)) rendreALaFile(0)
  ouvert.value = null
}
async function supprime(id) {
  const rang = lignes.value.findIndex((s) => s.id === id)
  if (ouvert.value?.id === id) ouvert.value = null
  relireApercu()
  await charger()
  await nextTick()
  rendreALaFile(rang)
}
function effacerFiltres() { etat.recherche = ''; etat.categories = [] }

async function exporter() {
  exportEnCours.value = true
  try {
    const categoryKeys = etat.categories.length ? [...etat.categories] : null
    const { rows, total: tous } = await api.listParticiperSignalements({ statutKeys: fileCourante.value.statuts, categoryKeys, page: 1, pageSize: EXPORT_MAX, search: etat.recherche.trim() })
    if (!rows.length) { toast('Cette file est vide : il n\'y a rien à exporter.', 'info'); return }
    const n = telechargerTableur(rows, referentiel, store.city)
    // Un export tronqué en silence se lirait comme un export complet
    if (tous > rows.length) toast(`Le tableur contient les ${n} signalements les plus récents sur ${tous}. Cherchez ou changez de file pour exporter les autres.`, 'warning')
    else toast(n === 1 ? 'Un signalement exporté.' : `${n} signalements exportés.`, 'success')
  } catch (e) {
    toast(`L'export n'a pas pu se faire : ${e.message}`, 'error')
  } finally {
    exportEnCours.value = false
  }
}
defineExpose({ exporter, exportEnCours })
</script>

<template>
  <div>
    <SyntheseFiles id="pt-tabs" v-model="etat.file" :comptes="comptes" :chiffres="chiffres" :alerte="apercu.alerte" />

    <div class="mt-6 flex flex-col gap-3 lg:flex-row lg:items-start">
      <div class="flex items-center gap-2 lg:w-72 lg:shrink-0">
        <ChampRecherche id="pt-search" v-model="etat.recherche" etiquette="Rechercher un signalement par sa référence, sa description ou son adresse" indication="Référence, description, adresse" class="min-w-0 flex-1" />
        <ToggleGroup v-model="vue" type="single" variant="outline" aria-label="Voir la liste ou la carte" class="shrink-0 lg:hidden" @update:model-value="(v) => { if (!v) vue = 'liste' }">
          <ToggleGroupItem value="liste" aria-label="Liste"><Icone :icone="LeftToRightListBulletIcon" /></ToggleGroupItem>
          <ToggleGroupItem value="carte" aria-label="Carte"><Icone :icone="MapsIcon" /></ToggleGroupItem>
        </ToggleGroup>
      </div>
      <FiltreCategories v-model="etat.categories" :nombres="nombresParCategorie" class="min-w-0 lg:flex-1" />
    </div>

    <div class="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
      <div :class="vue === 'carte' && 'max-lg:hidden'">
        <CarteListe id="pt-list-body" ref="liste" :chargement="chargement && !lignes.length" etiquette="Signalements">
          <template v-if="erreur || !lignes.length" #etat>
            <EtatVide v-if="erreur" :icone="Alert02Icon" titre="La file ne s'est pas chargée" :texte="`${erreur}.`">
              <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
            </EtatVide>
            <EtatVide v-else-if="filtre" :icone="Search01Icon" titre="Aucun signalement ne correspond" texte="Aucun signalement de cette file ne correspond à la recherche ou aux catégories choisies.">
              <Button variant="outline" @click="effacerFiltres">Tout montrer</Button>
            </EtatVide>
            <EtatVide v-else :icone="fileCourante.valeur === 'a-traiter' ? TaskDone01Icon : InboxIcon" :titre="fileCourante.vide" :texte="fileCourante.texteVide" />
          </template>
          <LigneSignalement
            v-for="s in lignes"
            :key="s.id"
            :signalement="s"
            :ouvert="ouvert?.id === s.id"
            :alerte="apercu.alerte"
            @ouvrir="ouvert = s"
            @survol="survol = $event"
          />
        </CarteListe>
        <PaginationListe v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-5" />
      </div>

      <div :class="['lg:sticky lg:top-6', vue === 'liste' && 'max-lg:hidden']">
        <CarteSignalements
          v-if="!apercu.erreur"
          :signalements="surLaCarte"
          :actif="survol || ouvert?.id || null"
          class="h-[65svh] lg:h-[calc(100svh-3rem)] lg:max-h-[52rem]"
          @ouvrir="ouvrirDepuisCarte"
        />
        <EtatVide v-else seul :icone="Alert02Icon" titre="La carte ne s'est pas chargée" :texte="`${apercu.erreur}. La liste reste complète.`">
          <Button variant="outline" @click="relireApercu"><Icone :icone="RefreshIcon" /> Réessayer</Button>
        </EtatVide>
      </div>
    </div>

    <FicheSignalement :signalement="ouvert" @fermer="fermer" @change="misAJour" @supprime="supprime" />
  </div>
</template>
