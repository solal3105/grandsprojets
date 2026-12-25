<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import { Add01Icon, Alert02Icon, ChartGanttIcon, LeftToRightListBulletIcon, RefreshIcon, Search01Icon, TrafficConeIcon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { TooltipProvider } from '@/components/ui/tooltip'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { pluriel } from '@/lib/nombres.js'
import { couleurDonnee } from '@/lib/presentation.js'
import { comparable } from '@/lib/texte.js'
import { adresses } from './adresses.js'
import { peutGerer } from './droits.js'
import { COULEUR_CHANTIER, etatDe, etatDuChantier, joursAvant, modeDe } from './etat.js'
import { useFlux } from './flux.js'
import { collectionDe, useTraces } from './traces.js'
import ApercuChantier from './ApercuChantier.vue'
import CarteChantiers from './CarteChantiers.vue'
import FriseChantiers from './FriseChantiers.vue'
import LigneChantier from './LigneChantier.vue'
import SourceFlux from './SourceFlux.vue'
import TuilesAvancement from './TuilesAvancement.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'
import { RouterLink, useRouter } from 'vue-router'

/* Les chantiers de l'espace, d'un coup d'œil : des chiffres qui sont aussi
 * les filtres (en tout, à valider, en cours, à venir, terminés), puis la
 * liste et la carte côte à côte, qui se répondent, ou la frise des dates.
 * Quand la carte publique lit un flux open data, ce sont les chantiers de ce
 * flux, sous la bande qui le présente, et ceux saisis ici restent
 * consultables par une dernière tuile. Un bandeau dit quand la carte
 * publique ne les montre pas : module éteint ou absent (il se règle dans la
 * page Modules), flux sans adresse (dans les réglages). */
const props = defineProps({ reglages: { type: Object, default: undefined } })
const router = useRouter()

const PAR_PAGE = 20
const etat = reactive({ filtre: 'tous', recherche: '', tri: 'avancement', page: 1, vue: 'liste' })
const chantiers = ref([])
const chargement = ref(true)
const erreur = ref('')
const occupes = ref(new Set())
const choisi = ref(null)
const survol = ref(null)
const racine = ref(null)

const mode = computed(() => modeDe(props.reglages))
const lectureSeule = computed(() => mode.value.source !== 'saisie')
const enFlux = computed(() => mode.value.source === 'flux')
const couleur = computed(() => couleurDonnee(props.reglages?.color, COULEUR_CHANTIER))

// Le flux se lit dès que les réglages le désignent, et de nouveau si son adresse change
const flux = useFlux()
watch(() => (enFlux.value ? props.reglages.url : null), (url) => { if (url) flux.lire(url) }, { immediate: true })
// La tuile choisie montre les chantiers du flux, sauf celle des chantiers saisis ici
const duFlux = computed(() => enFlux.value && etat.filtre !== 'saisis')

async function charger() {
  try {
    chantiers.value = await api.getTravaux()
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
// Les tracés des chantiers saisis, pour la carte (ceux du flux portent leur géométrie)
const traces = useTraces(chantiers)

/* ── Ce que montre la liste ── */
function chercher(liste) {
  const q = comparable(etat.recherche.trim())
  if (!q) return liste
  return liste.filter((c) => comparable([c.name, c.nature, c.localisation].join(' ')).includes(q))
}
const saisisCherches = computed(() => chercher(chantiers.value))
const fluxCherches = computed(() => chercher(flux.chantiers.value))
const groupe = (c) => etatDuChantier(c).groupe
const FILTRES = {
  tous: () => true,
  'a-valider': (c) => !c.approved,
  'en-cours': (c) => groupe(c) === 'en-cours',
  'a-venir': (c) => groupe(c) === 'a-venir',
  termines: (c) => groupe(c) === 'termines',
  saisis: () => true,
}
const nombre = (liste, filtre) => liste.filter(FILTRES[filtre]).length
// « 2 finissent sous 7 jours », ou la phrase pour zéro
const bientot = (n, un, plusieurs, quand, aucun) => (n ? `${pluriel(n, un, plusieurs)} ${quand}` : aucun)

// Les tuiles : un chiffre par avancement, et une phrase sur ce qui arrive bientôt
const tuiles = computed(() => {
  const l = enFlux.value ? fluxCherches.value : saisisCherches.value
  // La phrase d'une tuile ne compte que ses chantiers : ceux dont la date dite tombe entre de et a jours
  const proches = (filtre, date, de, a) => l.filter((c) => {
    const j = joursAvant(c[date])
    return FILTRES[filtre](c) && j !== null && j >= de && j <= a
  }).length
  const enCours = nombre(l, 'en-cours')
  const avancement = [
    { valeur: 'en-cours', libelle: 'En cours', compte: enCours, trait: etatDe('en_cours').trait, detail: bientot(proches('en-cours', 'date_fin', 0, 7), 'finit', 'finissent', 'd\'ici 7 jours', enCours ? 'Aucun ne finit d\'ici 7 jours' : 'Aucun en ce moment'), attrs: { 'data-status': 'en-cours' } },
    { valeur: 'a-venir', libelle: 'À venir', compte: nombre(l, 'a-venir'), trait: etatDe('a_venir').trait, detail: bientot(proches('a-venir', 'date_debut', 0, 30), 'commence', 'commencent', 'd\'ici 30 jours', 'Aucun d\'ici 30 jours'), attrs: { 'data-status': 'a-venir' } },
    { valeur: 'termines', libelle: 'Terminés', compte: nombre(l, 'termines'), trait: etatDe('termine').trait, detail: bientot(proches('termines', 'date_fin', -30, 0), 'fini', 'finis', 'depuis 30 jours', 'Aucun depuis 30 jours'), attrs: { 'data-status': 'termines' } },
  ]
  if (!lectureSeule.value) {
    const aValider = nombre(l, 'a-valider')
    // Publiés, ils ne sont sur la carte publique que si le module y est allumé
    const ou = props.reglages === undefined ? '' : mode.value.actif ? ' sur la carte' : ', hors de la carte publique'
    return [
      { valeur: 'tous', libelle: 'Tous les chantiers', compte: l.length, detail: `${pluriel(l.length - aValider, 'publié', 'publiés')}${ou}`, attrs: { 'data-status': '' } },
      { valeur: 'a-valider', libelle: 'À valider', compte: aValider, detail: aValider ? 'Attendent un administrateur' : 'Rien en attente', attrs: { 'data-status': 'pending' } },
      ...avancement,
    ]
  }
  const saisis = { valeur: 'saisis', libelle: 'Saisis ici', compte: saisisCherches.value.length, detail: 'Hors de la carte publique', attrs: { 'data-status': 'saisis' } }
  if (!enFlux.value) return [saisis]
  return [
    { valeur: 'tous', libelle: 'Tous les chantiers', compte: l.length, detail: 'Lus dans le flux', attrs: { 'data-status': '' } },
    ...avancement,
    // Les chantiers saisis avant le passage au flux : gardés, consultables
    ...(chantiers.value.length ? [saisis] : []),
  ]
})
// Une tuile qui disparaît avec la source ramène à la première
watch(tuiles, (liste) => { if (!liste.some((o) => o.valeur === etat.filtre)) etat.filtre = liste[0].valeur })

const RANG = { en_cours: 0, a_venir: 1, termine: 2 }
const trier = {
  'created_at:desc': (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  'created_at:asc': (a, b) => String(a.created_at).localeCompare(String(b.created_at)),
  'name:asc': (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'fr', { sensitivity: 'base' }),
  // Dans l'ordre de leur avancement : en cours (ceux qui finissent le plus tôt d'abord),
  // à venir (les plus proches d'abord), terminés (les derniers finis d'abord)
  avancement: (a, b) => {
    const [ea, eb] = [etatDuChantier(a).valeur, etatDuChantier(b).valeur]
    return RANG[ea] - RANG[eb] || (ea === 'termine'
      ? String(b.date_fin || '').localeCompare(String(a.date_fin || ''))
      : String((ea === 'en_cours' ? a.date_fin : a.date_debut) || '9').localeCompare(String((eb === 'en_cours' ? b.date_fin : b.date_debut) || '9')))
  },
}
const visibles = computed(() => (duFlux.value ? fluxCherches.value : saisisCherches.value)
  .filter(FILTRES[etat.filtre] || FILTRES.tous)
  .sort(trier[lectureSeule.value ? 'avancement' : etat.tri]))
const page = computed(() => visibles.value.slice((etat.page - 1) * PAR_PAGE, etat.page * PAR_PAGE))
const enLecture = computed(() => props.reglages === undefined || (duFlux.value ? flux.chargement.value : chargement.value))
const erreurListe = computed(() => (duFlux.value ? flux.erreur.value : erreur.value))
watch(() => [etat.filtre, etat.recherche, etat.tri], () => { etat.page = 1 })

/* ── La carte, reliée à la liste ── */
const collection = computed(() => collectionDe(visibles.value, traces.value))
const avecCarte = computed(() => !erreurListe.value && (enLecture.value || visibles.value.length > 0))
const chantierChoisi = computed(() => visibles.value.find((c) => String(c.id) === choisi.value) || null)
// Un contributeur ne modifie que ses chantiers encore à valider : les autres se lisent seulement
const seLit = (c) => lectureSeule.value || !peutGerer(store, c)
// Un chantier qui sort de la liste (filtre, recherche, suppression) n'est plus choisi
watch(visibles, () => { if (choisi.value && !chantierChoisi.value) choisi.value = null })

/** Choisit un chantier (depuis la liste, la frise ou la carte) : sa page s'ouvre et sa ligne se montre. */
async function choisir(id) {
  choisi.value = id && id === choisi.value ? null : id
  if (!choisi.value) return
  const rang = visibles.value.findIndex((c) => String(c.id) === choisi.value)
  if (rang >= 0) etat.page = Math.floor(rang / PAR_PAGE) + 1
  await nextTick()
  racine.value?.querySelector(`[role="listitem"][data-id="${CSS.escape(choisi.value)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

const VIDES_FLUX = {
  tous: { titre: 'Le flux ne donne aucun chantier', texte: 'Il répond, mais sans chantier : la carte publique n\'en affiche aucun.' },
  'en-cours': { titre: 'Aucun chantier en cours', texte: 'Aucun chantier du flux n\'a des dates qui couvrent aujourd\'hui.' },
  'a-venir': { titre: 'Aucun chantier à venir', texte: 'Aucun chantier du flux ne commence après aujourd\'hui.' },
  termines: { titre: 'Aucun chantier terminé', texte: 'Le flux ne garde pas les chantiers terminés, ou n\'en a pas encore.' },
}
const VIDES_SAISIS = {
  'a-valider': { titre: 'Rien à valider', texte: 'Les chantiers proposés par l\'équipe attendront ici qu\'un administrateur les publie.' },
  'en-cours': { titre: 'Aucun chantier en cours', texte: 'Un chantier paraît ici de son premier jour au dernier, avec le temps qu\'il lui reste.' },
  'a-venir': { titre: 'Aucun chantier à venir', texte: 'Annoncez les chantiers à venir : les habitants les voient sur la carte avant qu\'ils commencent.' },
  termines: { titre: 'Aucun chantier terminé', texte: 'Un chantier paraît ici le lendemain de son dernier jour, et reste consultable.' },
}
const vide = computed(() => {
  if (etat.recherche.trim()) return { icone: Search01Icon, titre: 'Aucun chantier ne correspond', texte: 'Aucun nom, nature ni adresse de chantier ne contient ce que vous avez saisi.', effacer: true }
  if (duFlux.value) return { icone: TrafficConeIcon, ...(VIDES_FLUX[etat.filtre] || VIDES_FLUX.tous) }
  if (lectureSeule.value) return { icone: TrafficConeIcon, titre: 'Aucun chantier saisi', texte: 'Les chantiers de la carte publique viennent du flux open data réglé pour l\'espace.' }
  if (VIDES_SAISIS[etat.filtre]) return { icone: TrafficConeIcon, ...VIDES_SAISIS[etat.filtre] }
  return { icone: TrafficConeIcon, titre: 'Aucun chantier pour l\'instant', texte: 'Saisissez les chantiers en cours et à venir : les habitants les retrouvent sur la carte, avec leurs dates.', creer: true }
})

/* ── Le bandeau : quand la carte publique ne montre pas ces chantiers ── */
// Allumer, ajouter ou nommer un module se fait dans la page Modules, réservée aux super administrateurs
const PAGE_MODULES = { name: 'modules' }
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
  <TooltipProvider :delay-duration="200">
  <div ref="racine" class="space-y-5">
    <Alert v-if="bandeau" id="tw-banner" variant="warning">
      <Icone :icone="Alert02Icon" />
      <AlertDescription class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span class="text-pretty">{{ bandeau.texte }}</span>
        <Button v-if="bandeau.modules" variant="outline" size="sm" class="shrink-0" as-child><RouterLink :to="PAGE_MODULES">Ouvrir la page Modules</RouterLink></Button>
        <Button v-else-if="bandeau.reglages" variant="outline" size="sm" class="shrink-0" @click="router.replace(adresses.reglages)">Régler le flux</Button>
      </AlertDescription>
    </Alert>

    <SourceFlux
      v-if="enFlux"
      :url="reglages.url"
      :lu="flux.lu.value"
      :erreur="flux.erreur.value"
      :chargement="flux.chargement.value"
      :nombre="flux.chantiers.value.length"
      @relire="flux.lire(reglages.url)"
    />

    <TuilesAvancement id="travaux-tabs" v-model="etat.filtre" :options="tuiles" />

    <div class="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
      <ChampRecherche id="travaux-search" v-model="etat.recherche" etiquette="Rechercher un chantier par son nom, sa nature ou son adresse" indication="Rechercher un chantier" class="sm:w-72" />
      <div class="flex gap-2 sm:ml-auto">
        <Select v-if="!lectureSeule" v-model="etat.tri">
          <SelectTrigger id="travaux-sort" aria-label="Trier les chantiers" class="h-10! min-w-0 flex-1 sm:w-44 sm:flex-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="avancement">Par avancement</SelectItem>
            <SelectItem value="created_at:desc">Plus récents</SelectItem>
            <SelectItem value="created_at:asc">Plus anciens</SelectItem>
            <SelectItem value="name:asc">Nom de A à Z</SelectItem>
          </SelectContent>
        </Select>
        <ToggleGroup v-model="etat.vue" type="single" variant="outline" :spacing="1" aria-label="Affichage des chantiers" class="h-10 shrink-0 rounded-3xl bg-input/40 p-1" @update:model-value="(v) => { if (!v) etat.vue = 'liste' }">
          <ToggleGroupItem value="liste" data-vue="liste" class="h-8 gap-1.5 rounded-3xl border-0 px-3 data-[state=on]:bg-background data-[state=on]:shadow-sm">
            <Icone :icone="LeftToRightListBulletIcon" /> <span class="max-sm:sr-only">Liste et carte</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="frise" data-vue="frise" class="h-8 gap-1.5 rounded-3xl border-0 px-3 data-[state=on]:bg-background data-[state=on]:shadow-sm">
            <Icone :icone="ChartGanttIcon" /> <span class="max-sm:sr-only">Frise</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>

    <AnimatePresence mode="wait" :initial="false">
      <Motion :key="etat.vue" :initial="{ opacity: 0, y: 6 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }">
        <div :class="['grid items-start gap-5', etat.vue === 'liste' && avecCarte && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]']">
          <div class="min-w-0">
            <CarteListe v-if="etat.vue === 'liste' || enLecture || erreurListe || !page.length" id="travaux-list-body" :chargement="enLecture" etiquette="Chantiers">
              <template v-if="erreurListe || !page.length" #etat>
                <!-- La bande du flux dit déjà pourquoi, et propose de réessayer -->
                <EtatVide v-if="duFlux && erreurListe" :icone="TrafficConeIcon" titre="Aucun chantier à montrer" texte="Les chantiers du flux paraîtront ici dès qu'il répondra." />
                <EtatVide v-else-if="erreurListe" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreurListe}.`">
                  <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
                </EtatVide>
                <EtatVide v-else :icone="vide.icone" :titre="vide.titre" :texte="vide.texte">
                  <Button v-if="vide.effacer" variant="outline" @click="etat.recherche = ''">Effacer la recherche</Button>
                  <Button v-else-if="vide.creer" as-child>
                    <RouterLink :to="adresses.nouveau"><Icone :icone="Add01Icon" /> Nouveau chantier</RouterLink>
                  </Button>
                </EtatVide>
              </template>
              <LigneChantier
                v-for="c in page"
                :key="c.id"
                :chantier="c"
                :couleur="couleur"
                :lecture-seule="seLit(c)"
                :occupe="occupes.has(c.id)"
                :choisi="choisi === String(c.id)"
                @choisir="choisir(String(c.id))"
                @survoler="survol = $event"
                @publier="publier(c, $event)"
                @supprimer="supprimer(c)"
              />
            </CarteListe>
            <FriseChantiers v-else :chantiers="page" :choisi="choisi" @choisir="choisir" @survoler="survol = $event" />
            <PaginationListe v-model="etat.page" :total="visibles.length" :par-page="PAR_PAGE" class="mt-5" />
          </div>

          <!-- La carte suit la liste sur ordinateur ; sur téléphone, elle la précède -->
          <div v-if="etat.vue === 'liste' && avecCarte" class="max-lg:order-first lg:sticky lg:top-6">
            <CarteChantiers
              :collection="collection"
              :survol="survol"
              :choisi="choisi"
              class="h-72 rounded-4xl shadow-sm ring-1 ring-foreground/5 sm:h-96 lg:h-[calc(100dvh-7rem)] lg:max-h-[52rem] lg:min-h-[28rem] dark:ring-foreground/10"
              @choisir="choisir"
              @survoler="survol = $event"
            >
              <template #apercu>
                <AnimatePresence>
                  <Motion
                    v-if="chantierChoisi"
                    :key="chantierChoisi.id"
                    :initial="{ opacity: 0, y: 12 }"
                    :animate="{ opacity: 1, y: 0 }"
                    :exit="{ opacity: 0, y: 8 }"
                    :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
                    class="absolute inset-x-3 bottom-3"
                  >
                    <ApercuChantier :chantier="chantierChoisi" :couleur="couleur" :lecture-seule="seLit(chantierChoisi)" @fermer="choisi = null" />
                  </Motion>
                </AnimatePresence>
              </template>
            </CarteChantiers>
          </div>
        </div>
      </Motion>
    </AnimatePresence>
  </div>
  </TooltipProvider>
</template>
