<script setup>
import { computed, inject, ref } from 'vue'
import {
  AlertCircleIcon, ArrowRight01Icon, ArrowUpRight01Icon, ChartLineData01Icon, DatabaseIcon, DrawingModeIcon, Mail01Icon, MapPinpoint01Icon, Pdf01Icon,
  PlugSocketIcon, PuzzleIcon, RefreshIcon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { suivreLien } from '@/lib/navigation.js'
import { ideesDeQuestions } from './lib/territoire.js'

/* Diagnostic terrain quand l'assistant ne peut pas répondre à l'espace, en
 * pleine page : le module n'est pas allumé (ce qu'il apporte, qui peut
 * l'allumer), les données du territoire se préparent, le service n'est pas
 * branché sur ce site, ou il ne répond pas. Chaque cas dit ce qui se passe
 * ensuite et ce que l'on peut faire. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, router } = props.contexte
const { territoire } = inject('diagnostic')
const { etat, relire } = territoire

// Le nom de l'espace (city_branding.brand_name) : le code de l'espace en attendant
const nom = ref(store.city)
api.getBranding?.().then((b) => { if (b?.brand_name) nom.value = b.brand_name }).catch(() => {})

// La page Modules, où un super administrateur allume le module ; la page du module sur le site, où l'équipe reçoit la demande
const PAGE_MODULES = '/admin/modules/'
const DEMANDE = '/diagnostic#contact'
// Un territoire pas encore prêt : un message à Solal, qui le prépare
const ecrire = computed(() => `mailto:solal@vazy.app?subject=${encodeURIComponent(`Diagnostic terrain pour ${nom.value}`)}`)

const APPORTS = [
  { icone: ChartLineData01Icon, titre: 'Des réponses chiffrées et sourcées', texte: 'En texte, en tableau ou en graphique, chaque chiffre avec sa source : accidents, transports en commun, population, logement, commerces.' },
  { icone: DrawingModeIcon, titre: 'Sur la carte', texte: 'Chaque réponse se place sur la carte. Tracez une zone, l\'assistant en donne les chiffres.' },
  { icone: DatabaseIcon, titre: 'Avec vos données', texte: 'Vos fichiers et votre flux Waze s\'ajoutent à ce qu\'il lit déjà.' },
  { icone: Pdf01Icon, titre: 'À emporter', texte: 'Une réponse part en note PDF ou en rapport de la zone. Les questions restent partagées entre les administrateurs de l\'espace.' },
]

// Quatre questions que l'on poserait sur l'espace, prises dans les idées de l'accueil de l'assistant
const exemples = computed(() => {
  const themes = ideesDeQuestions({ nom: nom.value, commune_centre: nom.value })
  return ['velo', 'securite', 'tc', 'habitants'].map((cle) => themes.find((t) => t.cle === cle)?.questions[0]).filter(Boolean)
})

const cas = computed(() => ({
  absent: {
    icone: MapPinpoint01Icon,
    titre: `Les données de ${nom.value} ne sont pas encore prêtes`,
    texte: 'L\'assistant lit les données publiques du territoire. Celles de cet espace restent à préparer.',
    ensuite: 'Écrivez à Solal, il les prépare pour l\'espace. Cette page s\'ouvre ensuite sur l\'assistant, sans rien à régler de votre côté.',
  },
  indisponible: {
    icone: PlugSocketIcon,
    titre: 'L\'assistant n\'est pas encore branché sur ce site',
    texte: 'Les questions passent par un service à part, que cette adresse du site ne joint pas.',
    ensuite: 'Ouvrez l\'administration depuis openprojets.com, où l\'assistant répond.',
  },
  erreur: {
    icone: AlertCircleIcon,
    titre: 'L\'assistant ne répond pas pour le moment',
    texte: 'La page a réessayé trois fois sans réponse. Le service est peut-être en train de redémarrer.',
    ensuite: 'Réessayez dans un instant. Les questions déjà posées et les données de l\'espace sont gardées.',
  },
}[etat.value]))
</script>

<template>
  <div class="min-h-0 overflow-y-auto">
    <!-- Le module n'est pas allumé : ce qu'il apporte, et qui peut l'allumer -->
    <div v-if="etat === 'eteint'" data-etat="eteint" class="mx-auto grid max-w-6xl items-start gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-16">
      <section class="etat-bloc flex flex-col gap-8" aria-labelledby="eteint-titre">
        <header class="flex flex-col gap-4">
          <p class="text-sm font-medium text-mod-diagnostic">Module non allumé pour {{ nom }}</p>
          <h2 id="eteint-titre" class="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Posez vos questions sur le territoire, l'assistant répond chiffres à l'appui
          </h2>
          <p class="max-w-xl text-[15px] leading-7 text-pretty text-muted-foreground">
            Diagnostic terrain lit les données publiques du territoire et celles de l'espace, puis répond à une question écrite comme on la poserait à un collègue.
          </p>
        </header>

        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <Button v-if="store.isGlobalAdmin" as="a" :href="PAGE_MODULES" size="lg" data-action="allumer" @click="suivreLien($event, PAGE_MODULES, router)">
              <Icone :icone="PuzzleIcon" data-icon="inline-start" />Allumer dans la page Modules
            </Button>
            <Button v-else as="a" :href="DEMANDE" target="_blank" rel="noopener" size="lg" data-action="demander">
              Demander l'ouverture à Open Projets<Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" />
            </Button>
          </div>
          <p class="max-w-xl text-sm text-pretty text-muted-foreground">
            {{ store.isGlobalAdmin
              ? 'Une fois allumé, les administrateurs de l\'espace le trouvent ici, sur les données de leur territoire.'
              : 'Un super administrateur d\'Open Projets l\'allume pour l\'espace. Les administrateurs le trouvent alors ici, sans rien à installer.' }}
          </p>
        </div>

        <ul class="grid gap-x-8 gap-y-6 border-t pt-8 sm:grid-cols-2" aria-label="Ce que fait l'assistant">
          <li v-for="a in APPORTS" :key="a.titre" class="flex gap-3.5">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-mod-diagnostic/10 text-mod-diagnostic [&_svg]:size-[1.125rem]" aria-hidden="true">
              <Icone :icone="a.icone" />
            </span>
            <span class="flex min-w-0 flex-col gap-1">
              <span class="text-sm font-medium">{{ a.titre }}</span>
              <span class="text-sm leading-6 text-pretty text-muted-foreground">{{ a.texte }}</span>
            </span>
          </li>
        </ul>
      </section>

      <section class="etat-bloc rounded-4xl bg-muted/50 p-6 ring-1 ring-foreground/6 sm:p-8" aria-labelledby="eteint-exemples">
        <h3 id="eteint-exemples" class="text-sm font-medium">Ce qu'on lui demande</h3>
        <p class="mt-1 text-sm text-pretty text-muted-foreground">Des questions que les administrateurs pourront poser sur {{ nom }}.</p>
        <ul class="mt-5 flex flex-col">
          <li v-for="q in exemples" :key="q" class="flex items-start gap-3 border-b border-foreground/8 py-3.5 text-[15px] leading-6 text-foreground/85 last:border-0">
            <Icone :icone="ArrowRight01Icon" class="mt-1 size-4 shrink-0 text-muted-foreground" />
            <span class="text-pretty">{{ q }}</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- Les données du territoire se préparent, le service n'est pas branché ou ne répond pas -->
    <section v-else-if="cas" :data-etat="etat" class="etat-bloc mx-auto flex max-w-xl flex-col items-start gap-6 px-5 py-12 sm:px-8 lg:py-20" :aria-labelledby="`etat-${etat}`">
      <span class="flex size-12 items-center justify-center rounded-2xl bg-background text-foreground/80 shadow-sm ring-1 ring-foreground/8 [&_svg]:size-6" aria-hidden="true">
        <Icone :icone="cas.icone" />
      </span>
      <div class="flex flex-col gap-3">
        <h2 :id="`etat-${etat}`" class="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{{ cas.titre }}</h2>
        <p class="text-[15px] leading-7 text-pretty text-muted-foreground">{{ cas.texte }}</p>
      </div>
      <div class="w-full rounded-2xl bg-muted/50 px-4 py-3.5 ring-1 ring-foreground/6">
        <p class="text-sm font-medium">Et ensuite</p>
        <p class="mt-1 text-sm leading-6 text-pretty text-muted-foreground">{{ cas.ensuite }}</p>
      </div>
      <Button v-if="etat === 'absent'" as="a" :href="ecrire" data-action="ecrire">
        <Icone :icone="Mail01Icon" data-icon="inline-start" />Écrire à solal@vazy.app
      </Button>
      <Button v-else-if="etat === 'erreur'" data-action="reessayer" @click="relire"><Icone :icone="RefreshIcon" data-icon="inline-start" />Réessayer</Button>
    </section>
  </div>
</template>

<style scoped>
/* L'entrée de la page : chaque bloc sort du flou à son tour, comme l'accueil de l'assistant. */
.etat-bloc { animation: sortie-du-flou 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
.etat-bloc + .etat-bloc { animation-delay: 0.12s; }
@keyframes sortie-du-flou { from { opacity: 0; filter: blur(10px); transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .etat-bloc { animation: none; } }
</style>
