<script setup>
import { computed, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { Add01Icon, ArrowDown01Icon, ArrowRight01Icon, Clock01Icon, MapsSearchIcon, MoreHorizontalIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import { useTheme } from '@/lib/theme.js'
import HistoriqueQuestions from '@/ecrans/diagnostic/HistoriqueQuestions.vue'
import VueQuestions from '@/ecrans/diagnostic/VueQuestions.vue'
import * as mesureDiagnostic from '@/ecrans/diagnostic/lib/mesure.js'
import { decrireCarteAffichee } from '@/ecrans/diagnostic/lib/carte-affichee.js'
import { useConversation } from '@/ecrans/diagnostic/useConversation.js'
import { useTerritoire } from '@/ecrans/diagnostic/useTerritoire.js'
import { useZone } from '@/ecrans/diagnostic/useZone.js'
import CreditEssai from './CreditEssai.vue'
import EtatEssai from './EtatEssai.vue'
import MarqueEssai from './MarqueEssai.vue'
import OffreEssai from './OffreEssai.vue'
import { DEMANDE_DEMO } from './liens.js'
import * as mesure from './mesure.js'
import { relaisDeLessai } from './relais.js'
import { lireCouverts, nomDuTerritoire } from './territoires.js'
import { peutPoser, rafraichir, visiteur } from './visiteur.js'

/* Les questions de l'essai, sur le territoire choisi : les écrans de
 * l'assistant de l'administration (ecrans/diagnostic/), posés avec le relais
 * du visiteur, sans compte ni équipe, et avec les mots de l'essai. Une
 * conversation a son adresse, et un retour arrière la referme sans quitter la
 * page. L'en-tête porte la jauge de l'essai et la demande de démonstration. */
const props = defineProps({ territoire: { type: String, required: true } })
const route = useRoute()
const router = useRouter()
const petit = useMediaQuery('(max-width: 1023px)')
const telephone = useMediaQuery('(max-width: 639px)')
const { theme } = useTheme()

const api = relaisDeLessai(props.territoire)
const territoire = useTerritoire(api)
const compte = { user: null }
const conversation = useConversation(api, { store: compte, noms: territoire.noms, carteAffichee: decrireCarteAffichee })
const zone = useZone(api)
const historique = ref(false)

provide('diagnostic', {
  api, compte, territoire, conversation, zone, equipe: ref(new Map()), sombre: computed(() => theme.value === 'dark'), donnees: false, garde: peutPoser,
  perimetre: {
    recentes: 'Vos dernières questions',
    historique: 'Les questions que vous avez posées sur ce territoire.',
    historiqueVide: 'Les questions que vous poserez sur ce territoire s\'afficheront ici.',
  },
})

lireCouverts()
const nom = computed(() => territoire.territoire.value?.nom || nomDuTerritoire(props.territoire) || 'Territoire')
const bloque = computed(() => ['absent', 'indisponible', 'erreur'].includes(territoire.etat.value))

// Le crédit se relit au retour sur la page : l'adresse a pu être confirmée dans un autre onglet
useEventListener(document, 'visibilitychange', () => { if (document.visibilityState === 'visible') rafraichir() })

// Sur la tablette d'un stand, l'écran du salon (/video) referme ce qu'on ne touche plus depuis une minute :
// tant qu'une réponse s'écrit, la page lui dit qu'on la regarde (même origine, message salon:etat).
const repondEnCours = computed(() => {
  const e = conversation.echanges.at(-1)
  return Boolean(e && e.v >= 0 && !e.r.termine)
})
if (visiteur.stand && window.parent !== window) {
  watch(repondEnCours, (attente) => window.parent.postMessage({ type: 'salon:etat', niveau: 0, attente }, window.location.origin))
}

const adresse = (id = null) => (id ? { name: 'essai-conversation', params: { territoire: props.territoire, conversation: id } } : { name: 'essai', params: { territoire: props.territoire } })

// Un retour arrière dans la page se lit ici : la carte et la conversation restent.
watch(() => route.params.conversation, (id) => {
  if (id && id !== conversation.conversation.value) conversation.ouvrir(id, 'navigation').catch(() => {})
  else if (!id && conversation.echanges.length) { conversation.nouvelle(); zone.effacer() }
})

// La conversation de l'adresse est rouverte ; une conversation inconnue ramène à une nouvelle question.
if (route.params.conversation) {
  conversation.ouvrir(route.params.conversation, 'address')
    .then((trouvee) => { if (!trouvee) router.replace(adresse()) })
    .catch(() => router.replace(adresse()))
}

function nouvelle() {
  conversation.nouvelle()
  zone.effacer()
  router.push(adresse())
}
function rouvrir(id, depuis) {
  historique.value = false
  conversation.ouvrir(id, depuis)
  router.push(adresse(id))
}
watch(historique, (o) => { if (o) mesureDiagnostic.historiqueOuvert() })
// La première question d'une conversation lui donne son adresse.
const posee = () => {
  if (!route.params.conversation) router.replace(adresse(conversation.conversation.value))
}
</script>

<template>
  <TooltipProvider :delay-duration="200">
    <div class="flex h-svh min-h-0 flex-col bg-background">
      <header class="flex h-14 shrink-0 items-center gap-2 border-b px-2.5 sm:gap-3 md:px-4">
        <MarqueEssai :compacte="petit" class="shrink-0" />
        <span class="h-5 w-px shrink-0 bg-border" aria-hidden="true" />
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="sm" class="min-w-0 shrink gap-1.5 px-2 font-normal" as-child data-action="changer-territoire">
              <RouterLink :to="{ name: 'choix' }">
                <span class="truncate">{{ nom }}</span><Icone :icone="ArrowDown01Icon" class="size-3.5 shrink-0 text-muted-foreground" />
              </RouterLink>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Changer de territoire</TooltipContent>
        </Tooltip>

        <div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <CreditEssai :compacte="telephone" />
          <template v-if="!telephone && !bloque">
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
          </template>
          <Button v-if="!petit" size="sm" as-child data-action="demo">
            <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('header')">Demander une démonstration<Icone :icone="ArrowRight01Icon" data-icon="inline-end" /></a>
          </Button>
          <DropdownMenu v-if="telephone || petit">
            <DropdownMenuTrigger as-child>
              <Button variant="ghost" size="icon-sm" aria-label="Plus d'actions" data-action="menu"><Icone :icone="MoreHorizontalIcon" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="min-w-56">
              <template v-if="telephone && !bloque">
                <DropdownMenuItem @select="nouvelle"><Icone :icone="Add01Icon" />Nouvelle question</DropdownMenuItem>
                <DropdownMenuItem @select="historique = true"><Icone :icone="Clock01Icon" />Questions posées</DropdownMenuItem>
              </template>
              <DropdownMenuItem @select="router.push({ name: 'choix' })"><Icone :icone="MapsSearchIcon" />Changer de territoire</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem as-child>
                <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('header')"><Icone :icone="ArrowRight01Icon" />Demander une démonstration</a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <EtatEssai v-if="bloque" :etat="territoire.etat.value" :message="territoire.message.value" class="min-h-0 flex-1" @relire="territoire.relire()" />
      <VueQuestions v-else class="min-h-0 flex-1" @posee="posee" @rouvrir="(id) => rouvrir(id, 'recent')" />

      <HistoriqueQuestions v-if="!bloque" v-model:open="historique" :actuelle="conversation.conversation.value" @ouvrir="(id) => rouvrir(id, 'history')" />
      <OffreEssai :territoire="props.territoire" />
    </div>
  </TooltipProvider>
</template>
