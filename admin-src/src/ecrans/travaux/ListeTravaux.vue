<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { Add01Icon, Alert02Icon, HardHatIcon, RefreshIcon, Search01Icon } from '@hugeicons/core-free-icons'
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
import { useFlux } from './flux.js'
import LigneChantier from './LigneChantier.vue'
import SourceFlux from './SourceFlux.vue'

/* La liste des chantiers de l'espace : à valider, publiés, ou tous, avec le
 * nombre de chacun pour la recherche en cours, triés et en pages. Quand la
 * carte publique lit un flux open data, la liste montre les chantiers de ce
 * flux (en cours, à venir, terminés) sous l'encadré qui le présente, et ceux
 * saisis ici restent consultables dans un dernier onglet. Un bandeau dit quand
 * la carte publique ne les montre pas : module éteint ou absent (il se règle
 * dans la page Modules), flux sans adresse (dans les réglages). */
const props = defineProps({ reglages: { type: Object, default: undefined } })
const { store, api, router, toast, confirm } = inject('contexte')
const naviguer = inject('naviguer')

const PAR_PAGE = 20
const etat = reactive({ filtre: 'tous', recherche: '', tri: 'created_at:desc', page: 1 })
const chantiers = ref([])
const chargement = ref(true)
const erreur = ref('')
const occupes = ref(new Set())

const mode = computed(() => modeDe(props.reglages))
const lectureSeule = computed(() => mode.value.source !== 'saisie')
const enFlux = computed(() => mode.value.source === 'flux')
const couleur = computed(() => couleurDonnee(props.reglages?.color, COULEUR_CHANTIER))

// Le flux se lit dès que les réglages le désignent, et de nouveau si son adresse change
const flux = useFlux()
watch(() => (enFlux.value ? props.reglages.url : null), (url) => { if (url) flux.lire(url) }, { immediate: true })
// L'onglet ouvert montre les chantiers du flux, sauf celui des chantiers saisis ici
const duFlux = computed(() => enFlux.value && etat.filtre !== 'saisis')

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
function chercher(liste) {
  const q = comparable(etat.recherche.trim())
  if (!q) return liste
  return liste.filter((c) => comparable([c.name, c.nature, c.localisation].join(' ')).includes(q))
}
const saisisCherches = computed(() => chercher(chantiers.value))
const fluxCherches = computed(() => chercher(flux.chantiers.value))
const FILTRES = {
  tous: () => true,
  'a-valider': (c) => !c.approved,
  publies: (c) => !!c.approved,
  'en-cours': (c) => c.etat === 'en_cours',
  'a-venir': (c) => c.etat === 'a_venir',
  termines: (c) => c.etat === 'termine',
  saisis: () => true,
}
const compte = (liste, filtre) => liste.filter(FILTRES[filtre]).length
const onglets = computed(() => {
  if (!lectureSeule.value) {
    const l = saisisCherches.value
    return [
      { valeur: 'tous', libelle: 'Tous', compte: l.length, attrs: { 'data-status': '' } },
      { valeur: 'a-valider', libelle: 'À valider', compte: compte(l, 'a-valider'), ton: 'attention', attrs: { 'data-status': 'pending' } },
      { valeur: 'publies', libelle: 'Publiés', compte: compte(l, 'publies'), attrs: { 'data-status': 'approved' } },
    ]
  }
  const saisis = { valeur: 'saisis', libelle: 'Saisis dans l\'administration', compte: saisisCherches.value.length, attrs: { 'data-status': 'saisis' } }
  if (!enFlux.value) return [saisis]
  const l = fluxCherches.value
  return [
    { valeur: 'tous', libelle: 'Tous', compte: l.length, attrs: { 'data-status': '' } },
    { valeur: 'en-cours', libelle: 'En cours', compte: compte(l, 'en-cours'), attrs: { 'data-status': 'en-cours' } },
    { valeur: 'a-venir', libelle: 'À venir', compte: compte(l, 'a-venir'), attrs: { 'data-status': 'a-venir' } },
    { valeur: 'termines', libelle: 'Terminés', compte: compte(l, 'termines'), attrs: { 'data-status': 'termines' } },
    // Les chantiers saisis avant le passage au flux : gardés, consultables
    ...(chantiers.value.length ? [saisis] : []),
  ]
})
// Un onglet qui disparaît avec la source ramène au premier
watch(onglets, (liste) => { if (!liste.some((o) => o.valeur === etat.filtre)) etat.filtre = liste[0].valeur })
const RANG = { en_cours: 0, a_venir: 1, termine: 2, prevu: 1 }
const trier = {
  'created_at:desc': (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  'created_at:asc': (a, b) => String(a.created_at).localeCompare(String(b.created_at)),
  'name:asc': (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'fr', { sensitivity: 'base' }),
  // Les chantiers qu'on ne saisit pas, dans l'ordre de leur avancement : en cours (les derniers commencés
  // d'abord), à venir (les plus proches d'abord), terminés (les derniers finis d'abord)
  avancement: (a, b) => (RANG[a.etat] ?? 0) - (RANG[b.etat] ?? 0) || (a.etat === 'a_venir'
    ? String(a.date_debut || '').localeCompare(String(b.date_debut || ''))
    : String((a.etat === 'termine' ? b.date_fin : b.date_debut) || '').localeCompare(String((a.etat === 'termine' ? a.date_fin : a.date_debut) || ''))),
}
const visibles = computed(() => (duFlux.value ? fluxCherches.value : saisisCherches.value)
  .filter(FILTRES[etat.filtre] || FILTRES.tous)
  .sort(trier[lectureSeule.value ? 'avancement' : etat.tri]))
const page = computed(() => visibles.value.slice((etat.page - 1) * PAR_PAGE, etat.page * PAR_PAGE))
const enLecture = computed(() => props.reglages === undefined || (duFlux.value ? flux.chargement.value : chargement.value))
const erreurListe = computed(() => (duFlux.value ? flux.erreur.value : erreur.value))
watch(() => [etat.filtre, etat.recherche, etat.tri], () => { etat.page = 1 })

const VIDES_FLUX = {
  tous: { titre: 'Le flux ne donne aucun chantier', texte: 'Il répond, mais sans chantier : la carte publique n\'en affiche aucun.' },
  'en-cours': { titre: 'Aucun chantier en cours', texte: 'Aucun chantier du flux n\'a des dates qui couvrent aujourd\'hui.' },
  'a-venir': { titre: 'Aucun chantier à venir', texte: 'Aucun chantier du flux ne commence après aujourd\'hui.' },
  termines: { titre: 'Aucun chantier terminé', texte: 'Le flux ne garde pas les chantiers terminés, ou n\'en a pas encore.' },
}
const vide = computed(() => {
  if (etat.recherche.trim()) return { icone: Search01Icon, titre: 'Aucun chantier ne correspond', texte: 'Aucun nom, nature ni adresse de chantier ne contient ce que vous avez saisi.', effacer: true }
  if (duFlux.value) return { icone: HardHatIcon, ...(VIDES_FLUX[etat.filtre] || VIDES_FLUX.tous) }
  if (lectureSeule.value) return { icone: HardHatIcon, titre: 'Aucun chantier saisi', texte: 'Les chantiers de la carte publique viennent du flux open data réglé pour l\'espace.' }
  if (etat.filtre === 'a-valider') return { icone: HardHatIcon, titre: 'Rien à valider', texte: 'Les chantiers proposés par l\'équipe attendront ici qu\'un administrateur les publie.' }
  if (etat.filtre === 'publies') return { icone: HardHatIcon, titre: 'Aucun chantier publié', texte: 'Un chantier paraît sur la carte publique une fois publié.' }
  return { icone: HardHatIcon, titre: 'Aucun chantier pour l\'instant', texte: 'Saisissez les chantiers en cours et à venir : les habitants les retrouvent sur la carte, avec leurs dates.', creer: true }
})

/* ── Le bandeau : quand la carte publique ne montre pas ces chantiers ── */
// Allumer, ajouter ou nommer un module se fait dans la page Modules, réservée aux super administrateurs
const PAGE_MODULES = '/admin/modules/'
const bandeau = computed(() => {
  if (props.reglages === undefined) return null
  const sa = store.isGlobalAdmin
  if (props.reglages === null) {
    return { texte: `Le module Travaux n'est pas dans l'espace : la carte publique ne montre pas ces chantiers.${sa ? '' : ' Seul un super administrateur peut l\'ajouter.'}`, modules: sa }
  }
  if (!mode.value.actif) {
    return { texte: `Le module Travaux est éteint : la carte publique ne montre pas ces chantiers.${sa ? '' : ' Seul un super administrateur peut l\'allumer.'}`, modules: sa }
  }
  if (mode.value.source === 'flux-sans-adresse') return { texte: 'Le module doit lire un flux open data, mais aucune adresse de flux n\'est réglée : la carte publique n\'affiche aucun chantier.', reglages: store.isAdmin }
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
    <Alert v-if="bandeau" id="tw-banner" variant="warning" class="mb-6">
      <Icone :icone="Alert02Icon" />
      <AlertDescription class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span class="text-pretty">{{ bandeau.texte }}</span>
        <Button v-if="bandeau.modules" as="a" :href="PAGE_MODULES" variant="outline" size="sm" class="shrink-0" @click="suivreLien($event, PAGE_MODULES, router)">Ouvrir la page Modules</Button>
        <Button v-else-if="bandeau.reglages" variant="outline" size="sm" class="shrink-0" @click="naviguer(adresses.reglages, { remplacer: true })">Régler le flux</Button>
      </AlertDescription>
    </Alert>

    <SourceFlux
      v-if="enFlux"
      :url="reglages.url"
      :geo="flux.geo.value"
      :lu="flux.lu.value"
      :erreur="flux.erreur.value"
      :chargement="flux.chargement.value"
      :nombre="flux.chantiers.value.length"
      :couleur="couleur"
      class="mb-8"
      @relire="flux.lire(reglages.url)"
    />

    <Onglets id="travaux-tabs" v-model="etat.filtre" :options="onglets" etiquette="Filtrer les chantiers">
      <template #outils>
        <div class="flex flex-col gap-2 sm:flex-row">
          <ChampRecherche id="travaux-search" v-model="etat.recherche" etiquette="Rechercher un chantier par son nom, sa nature ou son adresse" indication="Rechercher un chantier" class="sm:w-60" />
          <Select v-if="!lectureSeule" v-model="etat.tri">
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

      <CarteListe id="travaux-list-body" :chargement="enLecture" etiquette="Chantiers">
        <template v-if="erreurListe || !page.length" #etat>
          <!-- L'encadré du flux dit déjà pourquoi, et propose de réessayer -->
          <EtatVide v-if="duFlux && erreurListe" :icone="HardHatIcon" titre="Aucun chantier à montrer" texte="Les chantiers du flux paraîtront ici dès qu'il répondra." />
          <EtatVide v-else-if="erreurListe" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreurListe}.`">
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
