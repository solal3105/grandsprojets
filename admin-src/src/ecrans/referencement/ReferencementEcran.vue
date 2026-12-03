<script setup>
import { computed, reactive, ref } from 'vue'
import { Alert02Icon, RefreshIcon, Search01Icon, SearchVisualIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { FILTERS, confirmCopy, displayName, filterSpaces } from '@admin/sections/referencement/model.js'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PageReservee from '@/components/PageReservee.vue'
import JournalReferencement from './JournalReferencement.vue'
import LigneReferencement from './LigneReferencement.vue'

/* Quels espaces sont proposés aux moteurs de recherche : chacun avec ses
 * fiches publiques et son dernier changement, filtrés par onglet et par
 * recherche, puis le journal des derniers changements. Le réglage est
 * city_branding.indexable ; la base le garde (seul un super administrateur le
 * change) et tient le journal. Les calculs et les textes de confirmation
 * viennent de admin/sections/referencement/model.js, testé en pur JS. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, toast, confirm } = props.contexte

const JOURNAL = 30
const espaces = ref([])
const journal = ref([])
const journalIllisible = ref(false)
const chargement = ref(true)
const erreur = ref('')
const etat = reactive({ filter: FILTERS.all, query: '' })
const occupes = ref(new Set())

async function lireJournal() {
  try {
    journal.value = await api.getIndexingLog(JOURNAL)
    journalIllisible.value = false
  } catch (e) {
    console.warn('[administration] journal du référencement', e)
    journalIllisible.value = true
  }
}
async function charger() {
  chargement.value = true
  try {
    const [lignes] = await Promise.all([api.getIndexingOverview(), lireJournal()])
    espaces.value = lignes || []
    erreur.value = ''
  } catch (e) {
    console.error('[administration] référencement', e)
    erreur.value = e.message || 'erreur inconnue'
  } finally {
    chargement.value = false
  }
}
if (store.isGlobalAdmin) charger()

const parNom = (a, b) => displayName(a).localeCompare(displayName(b), 'fr', { sensitivity: 'base' })
const cherches = computed(() => filterSpaces(espaces.value, { query: etat.query }))
const visibles = computed(() => filterSpaces(espaces.value, etat).sort(parNom))
const onglets = computed(() => [
  { valeur: FILTERS.all, libelle: 'Tous', compte: cherches.value.length, attrs: { 'data-filter': 'all' } },
  { valeur: FILTERS.on, libelle: 'Proposés', compte: cherches.value.filter((r) => r.indexable !== false).length, attrs: { 'data-filter': 'on' } },
  { valeur: FILTERS.off, libelle: 'Retirés', compte: cherches.value.filter((r) => r.indexable === false).length, attrs: { 'data-filter': 'off' } },
])
const noms = computed(() => new Map(espaces.value.map((r) => [r.ville, displayName(r)])))
const vide = computed(() => {
  if (etat.query.trim()) return { icone: Search01Icon, titre: 'Aucun espace ne correspond', texte: 'Essayez le code de l\'espace, tel qu\'il paraît dans l\'adresse de sa carte.', effacer: true }
  if (etat.filter === FILTERS.off) return { icone: SearchVisualIcon, titre: 'Aucun espace n\'est retiré des moteurs', texte: 'Tous les espaces sont proposés aux moteurs de recherche.' }
  if (etat.filter === FILTERS.on) return { icone: SearchVisualIcon, titre: 'Aucun espace n\'est proposé aux moteurs', texte: 'Tous les espaces sont retirés des moteurs de recherche.' }
  return { icone: SearchVisualIcon, titre: 'Aucun espace', texte: 'Les espaces créés dans la page Villes paraîtront ici.' }
})

async function basculer(ligne, propose) {
  const oui = await confirm({ ...confirmCopy(ligne, propose), danger: !propose })
  if (!oui) return
  occupes.value = new Set(occupes.value).add(ligne.ville)
  try {
    const lue = await api.setCityIndexable(ligne.ville, propose)
    espaces.value = espaces.value.map((r) => (r.ville === ligne.ville ? { ...r, ...(lue || { indexable: propose }) } : r))
    toast(`L'espace « ${displayName(ligne)} » est ${propose ? 'proposé aux moteurs' : 'retiré des moteurs'}. Le plan du site suit dans l'heure, Google à son rythme.`, 'success')
    await lireJournal()
  } catch (e) {
    // PGRST116 : aucune ligne modifiée (droits) ; sinon le message de la base est déjà une phrase
    toast(e?.code === 'PGRST116'
      ? 'Le changement n\'a pas été enregistré. Rechargez la page et réessayez.'
      : `Le changement n'a pas été enregistré : ${e?.message || 'erreur inconnue'}`, 'error')
  } finally {
    const reste = new Set(occupes.value)
    reste.delete(ligne.ville)
    occupes.value = reste
  }
}
</script>

<template>
  <PageReservee
    v-if="!store.isGlobalAdmin"
    titre="Référencement"
    texte="Le choix des espaces proposés aux moteurs de recherche vaut pour toute la plateforme. Demandez à un super administrateur de retirer un espace des moteurs ou de l'y remettre."
  />
  <div v-else class="mx-auto max-w-6xl">
    <EnTete titre="Référencement" />

    <Onglets id="idx-tabs" v-model="etat.filter" :options="onglets" etiquette="Filtrer les espaces" class="mt-8">
      <template #outils>
        <ChampRecherche id="idx-search" v-model="etat.query" etiquette="Rechercher un espace par son nom ou son code" indication="Rechercher un espace" class="sm:w-64" />
      </template>

      <CarteListe id="idx-list" :chargement="chargement" etiquette="Espaces">
        <template v-if="erreur || !visibles.length" #etat>
          <EtatVide v-if="erreur" :icone="Alert02Icon" titre="Les espaces ne se sont pas chargés" :texte="`${erreur}.`">
            <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
          </EtatVide>
          <EtatVide v-else :icone="vide.icone" :titre="vide.titre" :texte="vide.texte">
            <Button v-if="vide.effacer" variant="outline" @click="etat.query = ''">Effacer la recherche</Button>
          </EtatVide>
        </template>
        <LigneReferencement
          v-for="r in visibles"
          :key="r.ville"
          :espace="r"
          :occupe="occupes.has(r.ville)"
          @basculer="basculer(r, $event)"
        />
      </CarteListe>
    </Onglets>

    <JournalReferencement v-if="!chargement && !erreur" :entrees="journal" :noms="noms" :erreur="journalIllisible" />
  </div>
</template>
