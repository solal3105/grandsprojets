<script setup>
import { computed, provide, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Add01Icon, Clock01Icon, DatabaseIcon, LockIcon, MessageSearch01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { TEINTES, pageDuModule } from '@/cadre/sections.js'
import { auteursEspace } from '@/lib/espace.js'
import { useTheme } from '@/lib/theme.js'
import { adresse, vueDe } from './adresses.js'
import * as mesure from './lib/mesure.js'
import { useConversation } from './useConversation.js'
import { useTerritoire } from './useTerritoire.js'
import { useZone } from './useZone.js'
import DossierAncien from './dossiers/DossierAncien.vue'
import EtatDiagnostic from './EtatDiagnostic.vue'
import HistoriqueQuestions from './HistoriqueQuestions.vue'
import VueDonnees from './donnees/VueDonnees.vue'
import VueQuestions from './VueQuestions.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { useRoute, useRouter } from 'vue-router'

/* Diagnostic terrain : l'assistant qui répond aux questions sur le territoire
 * de l'espace, chiffres à l'appui et sur la carte. Deux vues : les questions
 * (la conversation à gauche, la carte à droite) et les données qu'il lit. Les
 * questions de l'espace sont partagées par ses administrateurs ; le relais
 * (netlify/functions/assistant-diagnostic.mjs) ne sert qu'eux, et tient
 * l'enveloppe du jour de l'espace en base. La conversation, la zone tracée et
 * le territoire vivent ici, pour survivre à un passage par les données. */
const route = useRoute()
const router = useRouter()

const page = pageDuModule('diagnostic')
const lue = computed(() => vueDe(route))
const vue = computed(() => lue.value.vue)
const dossier = computed(() => (lue.value.vue === 'dossier' ? lue.value.id : null))
const historique = ref(false)
const petit = useMediaQuery('(max-width: 1023px)')
const { theme } = useTheme()

const territoire = store.isAdmin ? useTerritoire(api) : null
const conversation = store.isAdmin ? useConversation(api, { store, noms: territoire.noms }) : null
const zone = store.isAdmin ? useZone(api) : null
const equipe = ref(new Map())
if (store.isAdmin) auteursEspace().then((e) => { equipe.value = e })

provide('diagnostic', { territoire, conversation, zone, equipe, sombre: computed(() => theme.value === 'dark') })

// L'assistant ne peut pas répondre à l'espace (module éteint, territoire non couvert, service absent ou muet) :
// la page le dit en entier, sans les vues ni les gestes de la conversation. Un ancien dossier reste lisible,
// sauf quand le module est éteint.
const bloque = computed(() => ['eteint', 'absent', 'indisponible', 'erreur'].includes(territoire?.etat.value))
const ouvert = computed(() => store.isAdmin && !bloque.value)

function aller(v, { id = null, remplacer = false } = {}) {
  router[remplacer ? 'replace' : 'push']({ ...adresse({ vue: v, id }), query: route.query })
}

// Un retour arrière dans la page se lit ici, sans la remonter : la carte et la conversation restent.
watch(() => route.fullPath, () => {
  if (route.meta.section !== 'diagnostic' || !conversation || vue.value !== 'questions') return
  const id = lue.value.id
  if (id && id !== conversation.conversation.value) conversation.ouvrir(id, 'navigation').catch(() => {})
  else if (!id && conversation.echanges.length) { conversation.nouvelle(); zone.effacer() }
})

// La conversation de l'adresse est rouverte ; une conversation inconnue ramène à une nouvelle question.
if (conversation && vue.value === 'questions' && lue.value.id) {
  conversation.ouvrir(lue.value.id, 'address').then((trouvee) => { if (!trouvee) aller('questions', { remplacer: true }) }).catch(() => aller('questions', { remplacer: true }))
}

const onglet = computed({
  get: () => (vue.value === 'donnees' ? 'donnees' : 'questions'),
  set: (v) => aller(v, { id: v === 'questions' && conversation?.echanges.length ? conversation.conversation.value : null }),
})

function nouvelle() {
  conversation.nouvelle()
  zone.effacer()
  aller('questions')
}
// `depuis` : la liste des questions posées, ou les dernières conversations de l'accueil.
function rouvrir(id, depuis) {
  historique.value = false
  conversation.ouvrir(id, depuis)
  aller('questions', { id })
}
function ouvrirDossier(id) {
  historique.value = false
  aller('dossier', { id })
}
// Une question sur la zone d'un ancien dossier : une nouvelle conversation, la zone tracée telle quelle.
function questionnerZone(geometrie, titre) {
  mesure.zoneTracee('old_dossier')
  conversation.nouvelle()
  zone.tracer(geometrie, titre)
  aller('questions')
}
watch(historique, (o) => { if (o) mesure.historiqueOuvert() })
// La première question d'une conversation lui donne son adresse.
const posee = () => {
  if (vue.value === 'questions' && !lue.value.id) aller('questions', { id: conversation.conversation.value, remplacer: true })
}
</script>

<template>
  <TooltipProvider :delay-duration="200">
    <div class="flex h-[calc(100svh-1rem)] min-h-0 flex-col max-md:h-[calc(100svh-56px)]">
      <header class="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:gap-3 md:px-5">
        <span data-module="diagnostic" :class="['flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-[1.125rem]', TEINTES.diagnostic]" aria-hidden="true">
          <Icone :icone="page.icone" />
        </span>
        <!-- Sur téléphone, les onglets prennent la place du titre ; sans eux, il reste -->
        <h1 :class="['font-heading text-lg font-semibold tracking-tight', ouvert && 'hidden sm:block']">{{ page.libelle }}</h1>
        <Tabs v-if="ouvert" v-model="onglet" class="sm:ml-3">
          <TabsList aria-label="Vues de Diagnostic terrain" class="h-9">
            <TabsTrigger value="questions" data-tab="questions" class="px-3"><Icone :icone="MessageSearch01Icon" class="max-sm:hidden" />Questions</TabsTrigger>
            <TabsTrigger value="donnees" data-tab="donnees" class="px-3"><Icone :icone="DatabaseIcon" class="max-sm:hidden" />Données</TabsTrigger>
          </TabsList>
        </Tabs>
        <div v-if="ouvert" class="ml-auto flex items-center gap-1">
          <Tooltip :disabled="!petit">
            <TooltipTrigger as-child>
              <Button variant="ghost" :size="petit ? 'icon-sm' : 'sm'" aria-label="Questions posées" data-action="historique" @click="historique = true">
                <Icone :icone="Clock01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="max-lg:hidden">Questions posées</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Questions posées</TooltipContent>
          </Tooltip>
          <Tooltip :disabled="!petit">
            <TooltipTrigger as-child>
              <Button variant="outline" :size="petit ? 'icon-sm' : 'sm'" aria-label="Nouvelle question" data-action="nouvelle" @click="nouvelle">
                <Icone :icone="Add01Icon" :data-icon="petit ? undefined : 'inline-start'" /><span class="max-lg:hidden">Nouvelle question</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Nouvelle question</TooltipContent>
          </Tooltip>
        </div>
      </header>

      <div v-if="!store.isAdmin" class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
        <EtatVide seul :icone="LockIcon" titre="Section réservée aux administrateurs" texte="L'assistant du diagnostic répond aux administrateurs de l'espace. Demandez à l'un d'eux de vous donner ce rôle dans la page Utilisateurs." />
      </div>
      <EtatDiagnostic v-else-if="bloque && (vue !== 'dossier' || territoire.etat.value === 'eteint')" class="min-h-0 flex-1" />
      <VueQuestions v-else-if="vue === 'questions'" class="min-h-0 flex-1" @posee="posee" @donnees="aller('donnees')" @rouvrir="(id) => rouvrir(id, 'recent')" />
      <VueDonnees v-else-if="vue === 'donnees'" class="min-h-0 flex-1" />
      <DossierAncien
        v-else :id="dossier" :key="dossier" class="min-h-0 flex-1"
        :retour="adresse({ vue: 'questions', id: conversation?.echanges.length ? conversation.conversation.value : null })" @questionner="questionnerZone"
      />

      <HistoriqueQuestions v-if="ouvert" v-model:open="historique" :actuelle="conversation.conversation.value" @ouvrir="(id) => rouvrir(id, 'history')" @dossier="ouvrirDossier" />
    </div>
  </TooltipProvider>
</template>
