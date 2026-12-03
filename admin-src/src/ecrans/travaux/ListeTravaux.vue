<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { Add01Icon, Alert02Icon, HardHatIcon, InformationCircleIcon, RefreshIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { suivreLien } from '@/lib/navigation.js'
import { couleurDonnee } from '@/lib/presentation.js'
import { comparable } from '@/lib/texte.js'
import { adresses } from './adresses.js'
import { COULEUR_CHANTIER, modeDe } from './etat.js'
import LigneChantier from './LigneChantier.vue'

/* La liste des chantiers de l'espace : à valider, publiés, ou tous, avec le
 * nombre de chacun pour la recherche en cours, triés et en pages. Un bandeau
 * dit quand la carte publique ne les montre pas (module éteint, flux open
 * data) et mène aux réglages. */
const props = defineProps({ reglages: { type: Object, default: undefined } })
const { store, api, toast, confirm } = inject('contexte')
const naviguer = inject('naviguer')

const PAR_PAGE = 20
const etat = reactive({ filtre: 'tous', recherche: '', tri: 'created_at:desc', page: 1 })
const chantiers = ref([])
const chargement = ref(true)
const erreur = ref('')
const occupes = ref(new Set())

const mode = computed(() => modeDe(props.reglages))
const lectureSeule = computed(() => mode.value.source !== 'saisie')
const couleur = computed(() => couleurDonnee(props.reglages?.color, COULEUR_CHANTIER))

async function charger() {
  try {
    chantiers.value = (await api.getTravaux({ adminMode: true })) || []
    erreur.value = ''
  } catch (e) {
    // Une liste illisible n'est pas une liste vide : on le dit
    console.error('[administration] chantiers', e)
    erreur.value = e.message
  } finally {
    chargement.value = false
  }
}
charger()

/* ── Ce que montre la liste ── */
const cherches = computed(() => {
  const q = comparable(etat.recherche.trim())
  if (!q) return chantiers.value
  return chantiers.value.filter((c) => comparable([c.name, c.nature, c.localisation].join(' ')).includes(q))
})
const FILTRES = {
  tous: () => true,
  'a-valider': (c) => !c.approved,
  publies: (c) => !!c.approved,
}
const onglets = computed(() => (lectureSeule.value
  ? [{ valeur: 'tous', libelle: 'Saisis dans l\'administration', compte: cherches.value.length }]
  : [
      { valeur: 'tous', libelle: 'Tous', compte: cherches.value.length, attrs: { 'data-status': '' } },
      { valeur: 'a-valider', libelle: 'À valider', compte: cherches.value.filter(FILTRES['a-valider']).length, ton: 'attention', attrs: { 'data-status': 'pending' } },
      { valeur: 'publies', libelle: 'Publiés', compte: cherches.value.filter(FILTRES.publies).length, attrs: { 'data-status': 'approved' } },
    ]))
const trier = {
  'created_at:desc': (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  'created_at:asc': (a, b) => String(a.created_at).localeCompare(String(b.created_at)),
  'name:asc': (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'fr', { sensitivity: 'base' }),
}
const visibles = computed(() => cherches.value.filter(FILTRES[lectureSeule.value ? 'tous' : etat.filtre]).sort(trier[etat.tri]))
const page = computed(() => visibles.value.slice((etat.page - 1) * PAR_PAGE, etat.page * PAR_PAGE))
watch(() => [etat.filtre, etat.recherche, etat.tri], () => { etat.page = 1 })

const vide = computed(() => {
  if (etat.recherche.trim()) return { icone: Search01Icon, titre: 'Aucun chantier ne correspond', texte: 'Aucun nom, nature ni adresse de chantier ne contient ce que vous avez saisi.', effacer: true }
  if (lectureSeule.value) return { icone: HardHatIcon, titre: 'Aucun chantier saisi', texte: 'Les chantiers de la carte viennent du flux open data réglé pour l\'espace.' }
  if (etat.filtre === 'a-valider') return { icone: HardHatIcon, titre: 'Rien à valider', texte: 'Les chantiers proposés par l\'équipe attendront ici qu\'un administrateur les publie.' }
  if (etat.filtre === 'publies') return { icone: HardHatIcon, titre: 'Aucun chantier publié', texte: 'Un chantier paraît sur la carte publique une fois publié.' }
  return { icone: HardHatIcon, titre: 'Aucun chantier pour l\'instant', texte: 'Saisissez les chantiers en cours et à venir : les habitants les retrouvent sur la carte, avec leurs dates.', creer: true }
})

/* ── Le bandeau : quand la carte publique ne montre pas ces chantiers ── */
const bandeau = computed(() => {
  if (props.reglages === undefined) return null
  if (mode.value.source === 'flux-sans-adresse') return { ton: 'warning', icone: Alert02Icon, texte: 'Le module doit lire un flux open data, mais aucune adresse de flux n\'est réglée : la carte publique n\'affiche aucun chantier.', action: 'Régler le flux' }
  if (mode.value.source === 'flux') return { ton: 'default', icone: InformationCircleIcon, texte: 'La carte publique lit les chantiers d\'un flux open data. Ceux saisis ici sont gardés, mais n\'y paraissent plus et ne se modifient plus.', action: 'Changer de source' }
  if (!mode.value.actif) return { ton: 'warning', icone: Alert02Icon, texte: 'Le module Travaux n\'est pas activé : la carte publique ne montre pas ces chantiers.', action: 'Activer le module' }
  return null
})

/* ── Gestes ── */
async function agir(c, action) {
  occupes.value = new Set(occupes.value).add(c.id)
  try {
    await action()
  } finally {
    const reste = new Set(occupes.value)
    reste.delete(c.id)
    occupes.value = reste
  }
}

function publier(c, oui) {
  return agir(c, async () => {
    try {
      const ligne = await api.updateTravaux(c.id, { approved: oui })
      chantiers.value = chantiers.value.map((x) => (x.id === c.id ? { ...x, ...ligne, approved: oui } : x))
      toast(oui ? 'Chantier publié sur la carte.' : 'Chantier retiré de la carte.', 'success')
    } catch (e) {
      toast(`${oui ? 'Le chantier n\'a pas été publié' : 'Le chantier n\'a pas été retiré de la carte'} : ${e.message}`, 'error')
    }
  })
}

async function supprimer(c) {
  const oui = await confirm({
    title: 'Supprimer ce chantier ?',
    message: `« ${c.name || 'Ce chantier'} » disparaît de la liste et de la carte publique. La suppression est définitive.`,
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  await agir(c, async () => {
    try {
      await api.deleteTravaux(c.id)
      chantiers.value = chantiers.value.filter((x) => x.id !== c.id)
      toast('Chantier supprimé.', 'success')
    } catch (e) {
      toast(`Le chantier n'a pas été supprimé : ${e.message}`, 'error')
    }
  })
}
</script>

<template>
  <div>
    <Alert v-if="bandeau" id="tw-banner" :variant="bandeau.ton" class="mb-6">
      <Icone :icone="bandeau.icone" />
      <AlertDescription class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span class="text-pretty">{{ bandeau.texte }}</span>
        <Button v-if="store.isAdmin" variant="outline" size="sm" class="shrink-0" @click="naviguer(adresses.reglages, { remplacer: true })">{{ bandeau.action }}</Button>
      </AlertDescription>
    </Alert>

    <Onglets id="travaux-tabs" v-model="etat.filtre" :options="onglets" etiquette="Filtrer les chantiers">
      <template #outils>
        <div class="flex flex-col gap-2 sm:flex-row">
          <ChampRecherche id="travaux-search" v-model="etat.recherche" etiquette="Rechercher un chantier par son nom, sa nature ou son adresse" indication="Rechercher un chantier" class="sm:w-60" />
          <Select v-model="etat.tri">
            <SelectTrigger id="travaux-sort" aria-label="Trier les chantiers" class="h-10! w-full shrink-0 sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="created_at:desc">Plus récents</SelectItem>
              <SelectItem value="created_at:asc">Plus anciens</SelectItem>
              <SelectItem value="name:asc">Nom de A à Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </template>

      <CarteListe id="travaux-list-body" :chargement="chargement || reglages === undefined" etiquette="Chantiers">
        <template v-if="erreur || !page.length" #etat>
          <EtatVide v-if="erreur" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreur}.`">
            <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
          </EtatVide>
          <EtatVide v-else :icone="vide.icone" :titre="vide.titre" :texte="vide.texte">
            <Button v-if="vide.effacer" variant="outline" @click="etat.recherche = ''">Effacer la recherche</Button>
            <Button v-else-if="vide.creer" as="a" :href="adresses.nouveau" @click="suivreLien($event, adresses.nouveau, { navigate: naviguer })">
              <Icone :icone="Add01Icon" /> Nouveau chantier
            </Button>
          </EtatVide>
        </template>
        <LigneChantier
          v-for="c in page"
          :key="c.id"
          :chantier="c"
          :couleur="couleur"
          :lecture-seule="lectureSeule"
          :occupe="occupes.has(c.id)"
          @publier="publier(c, $event)"
          @supprimer="supprimer(c)"
        />
      </CarteListe>
      <PaginationListe v-model="etat.page" :total="visibles.length" :par-page="PAR_PAGE" class="mt-5" />
    </Onglets>
  </div>
</template>
