<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { Alert02Icon, InboxIcon, RefreshIcon, Search01Icon, TaskDone01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { EXPORT_MAX, telechargerTableur } from './export.js'
import { FILES } from './referentiel.js'
import FicheSignalement from './FicheSignalement.vue'
import LigneSignalement from './LigneSignalement.vue'

/* La file des signalements confirmés par leurs auteurs, rangée en quatre
 * files (À traiter, En cours, Clos, Tous), avec le nombre de chacune pour la
 * recherche en cours. Un signalement s'ouvre en panneau. Les dépôts que
 * l'habitant n'a pas confirmés par courriel n'y paraissent jamais. */
const { store, api, toast } = inject('contexte')
const referentiel = inject('referentiel')

const PAR_PAGE = 20
const etat = reactive({ file: 'a-traiter', recherche: '', page: 1 })
const lignes = ref([])
const total = ref(0)
const comptes = ref({})
const chargement = ref(true)
const erreur = ref('')
const ouvert = ref(null)
const exportEnCours = ref(false)

const fileCourante = computed(() => FILES.find((f) => f.valeur === etat.file))
const onglets = computed(() => FILES.map((f) => ({
  valeur: f.valeur,
  libelle: f.libelle,
  compte: comptes.value[f.valeur] ?? null,
  ton: f.valeur === 'a-traiter' ? 'attention' : undefined,
  attrs: { 'data-tab': f.valeur },
})))

let jeton = 0
async function charger() {
  const n = ++jeton
  chargement.value = true
  try {
    const recherche = etat.recherche.trim()
    const [page, ...nombres] = await Promise.all([
      api.listParticiperSignalements({ statutKeys: fileCourante.value.statuts, page: etat.page, pageSize: PAR_PAGE, search: recherche }),
      ...FILES.map((f) => api.listParticiperSignalements({ statutKeys: f.statuts, page: 1, pageSize: 1, search: recherche }).then((r) => r.total).catch(() => null)),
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
watch(() => etat.file, () => { etat.page = 1; charger() })
watch(() => etat.page, (p, avant) => { if (p !== avant) charger() })

/** Le signalement ouvert a changé (statut, publication) : la file suit, le panneau garde la ligne à jour. */
function misAJour(ligne) {
  if (ligne) ouvert.value = ligne
  charger()
}
function supprime() { ouvert.value = null; charger() }

async function exporter() {
  exportEnCours.value = true
  try {
    const { rows, total: tous } = await api.listParticiperSignalements({ statutKeys: fileCourante.value.statuts, page: 1, pageSize: EXPORT_MAX, search: etat.recherche.trim() })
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
    <Onglets id="pt-tabs" v-model="etat.file" :options="onglets" etiquette="Files de signalements">
      <template #outils>
        <ChampRecherche id="pt-search" v-model="etat.recherche" etiquette="Rechercher un signalement par sa référence, sa description ou son adresse" indication="Référence, description, adresse" class="lg:w-72" />
      </template>

      <CarteListe id="pt-list-body" :chargement="chargement && !lignes.length" etiquette="Signalements">
        <template v-if="erreur || !lignes.length" #etat>
          <EtatVide v-if="erreur" :icone="Alert02Icon" titre="La file ne s'est pas chargée" :texte="`${erreur}.`">
            <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
          </EtatVide>
          <EtatVide v-else-if="etat.recherche.trim()" :icone="Search01Icon" titre="Aucun signalement ne correspond" texte="Aucune référence, description ni adresse de cette file ne contient ce que vous avez saisi.">
            <Button variant="outline" @click="etat.recherche = ''">Effacer la recherche</Button>
          </EtatVide>
          <EtatVide v-else :icone="fileCourante.valeur === 'a-traiter' ? TaskDone01Icon : InboxIcon" :titre="fileCourante.vide" :texte="fileCourante.texteVide" />
        </template>
        <LigneSignalement v-for="s in lignes" :key="s.id" :signalement="s" @ouvrir="ouvert = s" />
      </CarteListe>
      <PaginationListe v-model="etat.page" :total="total" :par-page="PAR_PAGE" class="mt-5" />
    </Onglets>

    <FicheSignalement :signalement="ouvert" @fermer="ouvert = null" @change="misAJour" @supprime="supprime" />
  </div>
</template>
