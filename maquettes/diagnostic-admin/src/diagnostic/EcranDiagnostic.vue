<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Add01Icon, Cancel01Icon, Clock01Icon, InformationCircleIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { territoire } from '@/data/territoire.js'
import { numeroterRenvois } from '@/lib/reponse.js'
import { creerRejeu } from './rejeu.js'
import { COMPOSITIONS } from './presentation.js'
import AccueilDiagnostic from './AccueilDiagnostic.vue'
import CarteDiagnostic from './CarteDiagnostic.vue'
import ChiffreAnime from './ChiffreAnime.vue'
import DonneesTerritoire from './DonneesTerritoire.vue'
import EchangeDiagnostic from './EchangeDiagnostic.vue'
import HistoriqueQuestions from './HistoriqueQuestions.vue'
import ZoneQuestion from './ZoneQuestion.vue'

/* L'écran Diagnostic terrain de l'administration : la conversation à gauche,
 * la carte à droite, qui suit la réponse que l'on lit. Sur téléphone, chaque
 * réponse porte sa propre carte, qui s'agrandit en plein écran. */
const props = defineProps({ sombre: { type: Boolean, default: false } })
const emit = defineEmits(['theme'])

const enregistrements = shallowRef([])
const communes = shallowRef([])
const echanges = ref([])
const actif = ref(-1)
const question = ref('')
const avis = ref('')
const onglet = ref('questions')
const historique = ref(false)
const agrandie = ref(null)
const surbrillance = ref(null)
const focus = ref(null)
const fil = ref(null)
const zoneBas = ref(null)
const petit = useMediaQuery('(max-width: 1023px)')

onMounted(async () => {
  const [a, b] = await Promise.all(['conversations', 'communes'].map((n) => fetch(`./donnees/${n}.json`).then((r) => r.json())))
  enregistrements.value = a
  communes.value = b
  // Une adresse peut ouvrir une réponse ou les données (?reponse=B.1, ?onglet=donnees)
  const p = new URLSearchParams(location.search)
  const r = a.find((x) => x.id === p.get('reponse'))
  if (r) ouvrir(r)
  if (p.get('onglet') === 'donnees') onglet.value = 'donnees'
})

// ── Conversation ─────────────────────────────────────────────────────────────
const normaliser = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
const arreterTout = () => echanges.value.forEach((e) => e.arreter())
onBeforeUnmount(arreterTout)

function poser(texte) {
  const enr = enregistrements.value.find((e) => normaliser(e.question) === normaliser(texte))
  if (!enr) {
    avis.value = "La maquette ne rejoue que les trois réponses enregistrées. Dans l'écran réel, cette question part au moteur et sa réponse s'écrit ici."
    return
  }
  avis.value = ''
  question.value = ''
  const r = reactive(creerRejeu(enr, { acceleration: 2.5 }))
  echanges.value.push(r)
  actif.value = echanges.value.length - 1
  r.jouer()
  nextTick(() => fil.value?.querySelectorAll('[data-echange]')[actif.value]?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function ouvrir(enr) {
  arreterTout()
  const r = reactive(creerRejeu(enr))
  r.tout()
  echanges.value = [r]
  actif.value = 0
  onglet.value = 'questions'
  avis.value = ''
}
function nouvelle() {
  arreterTout()
  echanges.value = []
  actif.value = -1
  question.value = ''
  avis.value = ''
  onglet.value = 'questions'
}
function prolonger(s) {
  question.value = s
  zoneBas.value?.focaliser()
}
function outil(nom) {
  if (nom === 'donnees') { onglet.value = 'donnees'; return }
  avis.value = nom === 'zone'
    ? "Dans l'écran réel, la carte passe en tracé : la zone dessinée devient le cadre de la question."
    : "Dans l'écran réel, le fichier joint est lu pour cette question seulement, sans entrer dans les données de l'espace."
}

// La carte suit l'échange dont le haut a passé le premier tiers du fil.
function suivre() {
  const els = fil.value?.querySelectorAll('[data-echange]') || []
  if (!els.length) return
  const repere = fil.value.getBoundingClientRect().top + fil.value.clientHeight * 0.35
  let i = 0
  els.forEach((el, k) => { if (el.getBoundingClientRect().top <= repere) i = k })
  actif.value = i
}

// ── Carte ────────────────────────────────────────────────────────────────────
const reponseDe = (e) => e && {
  id: e.enregistrement.id,
  enCours: e.phase === 'recherche',
  zones: e.zones,
  couches: e.couches,
  renvois: numeroterRenvois(e.texte, e.final.refs),
}
const echangeActif = computed(() => echanges.value[actif.value] || null)
const nettoyer = (t) => String(t || '').replace(/\s*\([^)]*\)/g, '').replace(/, rayon de .*$/, '')
const titreCarte = computed(() => {
  const e = echangeActif.value
  if (!e) return { titre: territoire.nom, texte: `${territoire.communes} communes` }
  const c = COMPOSITIONS[e.enregistrement.id]
  const z = e.phase === 'recherche' ? e.zones[0] : e.zones.find((x) => x.id === c.titre)
  return {
    titre: nettoyer(z?.label) || 'Je cherche la zone',
    texte: e.phase === 'recherche' ? 'Recherche en cours' : echanges.value.length > 1 ? `Réponse ${actif.value + 1} sur ${echanges.value.length}` : 'Zone étudiée',
  }
})
const CHIFFRES = [
  { valeur: territoire.couches.accidents.nombre, texte: 'accidents corporels, 2020 à 2024' },
  { valeur: territoire.couches.barometre_points_noirs.nombre, texte: 'points à améliorer, Baromètre vélo 2025' },
  { valeur: territoire.couches.etablissements_scolaires.nombre, texte: 'écoles, collèges et lycées' },
  { valeur: territoire.couches.compteurs.nombre, texte: 'compteurs vélo' },
]
</script>

<template>
  <div class="module-diagnostic flex h-svh min-h-0 flex-col">
    <header class="flex h-14 shrink-0 items-center gap-2 border-b px-3 lg:px-4">
      <SidebarTrigger class="-ml-1" />
      <Separator orientation="vertical" class="mr-1 hidden data-[orientation=vertical]:h-4 md:block" />
      <Breadcrumb class="hidden md:block">
        <BreadcrumbList>
          <BreadcrumbItem>{{ territoire.nom }}</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Diagnostic terrain</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Tabs v-model="onglet" class="md:ml-4">
        <TabsList>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="donnees">Données</TabsTrigger>
        </TabsList>
      </Tabs>
      <div class="ml-auto flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" :size="petit ? 'icon-sm' : 'sm'" aria-label="Questions posées" @click="historique = true">
              <HugeiconsIcon :icon="Clock01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="hidden lg:inline">Questions posées</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent class="lg:hidden">Questions posées</TooltipContent>
        </Tooltip>
        <Button variant="outline" :size="petit ? 'icon-sm' : 'sm'" aria-label="Nouvelle question" @click="nouvelle">
          <HugeiconsIcon :icon="Add01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="hidden lg:inline">Nouvelle question</span>
        </Button>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon-sm" :aria-label="sombre ? 'Passer en clair' : 'Passer en sombre'" @click="emit('theme')">
              <HugeiconsIcon :icon="sombre ? Sun03Icon : Moon02Icon" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{{ sombre ? 'Passer en clair' : 'Passer en sombre' }}</TooltipContent>
        </Tooltip>
      </div>
    </header>

    <div v-if="onglet === 'donnees'" class="min-h-0 flex-1 overflow-y-auto">
      <DonneesTerritoire />
    </div>

    <div v-else class="flex min-h-0 flex-1">
      <section class="flex min-w-0 flex-1 flex-col lg:max-w-[40rem] lg:min-w-[28rem] lg:flex-none lg:basis-[44%]" aria-label="Conversation">
        <div ref="fil" class="fil min-h-0 flex-1 overflow-y-auto overscroll-contain" :class="echanges.length && 'fil--fondu'" @scroll.passive="suivre">
          <div class="mx-auto flex w-full max-w-2xl flex-col px-4 sm:px-8" :class="echanges.length ? 'gap-12 py-8' : 'py-10 lg:py-16'">
            <AccueilDiagnostic
              v-if="!echanges.length" v-model="question" :enregistrements="enregistrements"
              @poser="poser" @rejouer="poser($event.question)" @outil="outil"
            />
            <div v-for="(e, i) in echanges" :key="i" data-echange class="scroll-mt-6">
              <EchangeDiagnostic
                :echange="e" @survol="surbrillance = $event" @choisir="focus = { numero: $event }; actif = i"
                @suite="prolonger"
              >
                <template v-if="petit && e.phase !== 'attente'" #carte>
                  <div class="relative h-60 overflow-hidden rounded-3xl ring-1 ring-foreground/8">
                    <CarteDiagnostic compacte :sombre="sombre" :communes="communes" :reponse="reponseDe(e)" @agrandir="agrandie = i" />
                  </div>
                </template>
              </EchangeDiagnostic>
            </div>
            <div v-if="echanges.length" class="h-[30vh] shrink-0" aria-hidden="true" />
          </div>
        </div>

        <div v-if="echanges.length || avis" class="shrink-0 px-3 pb-3 sm:px-8 sm:pb-5">
          <div class="mx-auto flex max-w-2xl flex-col gap-2">
            <Transition enter-from-class="opacity-0 translate-y-1" enter-active-class="transition duration-300 ease-out" leave-to-class="opacity-0" leave-active-class="transition duration-150">
              <p v-if="avis" role="status" class="flex items-start gap-2.5 rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                <HugeiconsIcon :icon="InformationCircleIcon" class="mt-0.5 size-4 shrink-0" />
                <span class="flex-1 text-pretty">{{ avis }}</span>
                <button type="button" class="-mr-1 grid size-6 shrink-0 place-items-center rounded-full hover:bg-background/60" aria-label="Fermer le message" @click="avis = ''">
                  <HugeiconsIcon :icon="Cancel01Icon" class="size-3.5" />
                </button>
              </p>
            </Transition>
            <ZoneQuestion
              v-if="echanges.length" ref="zoneBas" v-model="question" :occupe="echanges.at(-1)?.phase === 'recherche' || echanges.at(-1)?.phase === 'redaction'"
              invite="Une autre question, ou une précision" @envoyer="poser" @arreter="echanges.at(-1)?.tout()" @outil="outil"
            />
          </div>
        </div>
      </section>

      <section v-if="!petit" class="flex min-w-0 flex-1 p-3 pl-0" aria-label="Carte">
        <div class="relative flex-1 overflow-hidden rounded-4xl ring-1 ring-foreground/8">
          <CarteDiagnostic :sombre="sombre" :communes="communes" :reponse="reponseDe(echangeActif)" :surbrillance="surbrillance" :focus="focus">
            <template #titre>
              <div class="max-w-md rounded-3xl bg-background/95 px-4 py-2.5 shadow-md ring-1 ring-foreground/5 backdrop-blur-xl">
                <p class="text-xs text-muted-foreground">{{ titreCarte.texte }}</p>
                <p class="truncate text-sm font-medium">{{ titreCarte.titre }}</p>
              </div>
            </template>
            <template v-if="!echanges.length" #bas>
              <div class="w-[22rem] max-w-full rounded-3xl bg-background/95 px-5 py-4 shadow-md ring-1 ring-foreground/5 backdrop-blur-xl">
                <p class="text-sm font-medium">Le territoire en quelques chiffres</p>
                <ul class="mt-3 grid grid-cols-2 gap-x-6 gap-y-3">
                  <li v-for="c in CHIFFRES" :key="c.texte">
                    <span class="block text-xl font-semibold tracking-tight"><ChiffreAnime :valeur="c.valeur" /></span>
                    <span class="block text-xs leading-snug text-muted-foreground">{{ c.texte }}</span>
                  </li>
                </ul>
              </div>
            </template>
          </CarteDiagnostic>
        </div>
      </section>
    </div>

    <HistoriqueQuestions v-model:open="historique" :enregistrements="enregistrements" @ouvrir="ouvrir" />

    <Drawer :open="agrandie !== null" @update:open="(o) => { if (!o) agrandie = null }">
      <DrawerContent class="module-diagnostic h-[88svh]" @open-auto-focus.prevent>
        <DrawerHeader class="sr-only">
          <DrawerTitle>Carte de la réponse</DrawerTitle>
          <DrawerDescription>La zone étudiée et les objets cités dans la réponse.</DrawerDescription>
        </DrawerHeader>
        <div class="relative min-h-0 flex-1 overflow-hidden rounded-t-3xl">
          <CarteDiagnostic v-if="agrandie !== null" :sombre="sombre" :communes="communes" :reponse="reponseDe(echanges[agrandie])" />
        </div>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<style scoped>
/* Le bas du fil s'efface sous la zone de question au lieu d'y être coupé net. */
.fil--fondu { mask-image: linear-gradient(to bottom, black calc(100% - 2.5rem), transparent); }
</style>
