<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { DatabaseIcon, LockIcon, MessageSearch01Icon } from '@hugeicons/core-free-icons'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { TEINTES, pageDuModule } from '@/cadre/sections.js'
import { auteursEspace } from '@/lib/espace.js'
import { adresse, vueDe } from './adresses.js'
import { useSessionDiagnostic } from './useSessionDiagnostic.js'
import ActionsConversation from './ActionsConversation.vue'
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
const petit = useMediaQuery('(max-width: 1023px)')

function aller(v, { id = null, remplacer = false } = {}) {
  router[remplacer ? 'replace' : 'push']({ ...adresse({ vue: v, id }), query: route.query })
}

const equipe = ref(new Map())
if (store.isAdmin) auteursEspace().then((e) => { equipe.value = e })
// Ce que les vues partagent avec l'essai public (src/essai/), qui les pose avec son relais, son visiteur et ses mots.
const { territoire, conversation, historique, nouvelle, rouvrir, posee } = useSessionDiagnostic({
  api, compte: store, actif: store.isAdmin,
  // La conversation de l'adresse, tant que la page montre les questions de cette section.
  idLu: () => (route.meta.section === 'diagnostic' && vue.value === 'questions' ? lue.value.id : undefined),
  aller: (id, options) => aller('questions', { id, ...options }),
  partage: {
    equipe, donnees: true,
    perimetre: {
      recentes: 'Dernières questions de l\'espace',
      historique: 'Les questions posées dans cet espace par ses administrateurs.',
      historiqueVide: 'Les questions posées par les administrateurs de l\'espace s\'afficheront ici.',
    },
  },
})

// L'assistant ne peut pas répondre à l'espace (module éteint, territoire non couvert, service absent ou muet) :
// la page le dit en entier, sans les vues ni les gestes de la conversation.
const bloque = computed(() => ['eteint', 'absent', 'indisponible', 'erreur'].includes(territoire?.etat.value))
const ouvert = computed(() => store.isAdmin && !bloque.value)

const onglet = computed({
  get: () => (vue.value === 'donnees' ? 'donnees' : 'questions'),
  set: (v) => aller(v, { id: v === 'questions' && conversation?.echanges.length ? conversation.conversation.value : null }),
})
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
          <ActionsConversation :petit="petit" @historique="historique = true" @nouvelle="nouvelle" />
        </div>
      </header>

      <div v-if="!store.isAdmin" class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
        <EtatVide seul :icone="LockIcon" titre="Section réservée aux administrateurs" texte="L'assistant du diagnostic répond aux administrateurs de l'espace. Demandez à l'un d'eux de vous donner ce rôle dans la page Utilisateurs." />
      </div>
      <EtatDiagnostic v-else-if="bloque" class="min-h-0 flex-1" />
      <VueQuestions v-else-if="vue === 'questions'" class="min-h-0 flex-1" @posee="posee" @donnees="aller('donnees')" @rouvrir="(id) => rouvrir(id, 'recent')" />
      <VueDonnees v-else class="min-h-0 flex-1" />

      <HistoriqueQuestions v-if="ouvert" v-model:open="historique" :actuelle="conversation.conversation.value" @ouvrir="(id) => rouvrir(id, 'history')" />
    </div>
  </TooltipProvider>
</template>
