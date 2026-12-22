<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Alert02Icon, ArrowRight01Icon, BicycleIcon, Bus01Icon, Clock01Icon, DatabaseIcon, Home01Icon, WalkingIcon } from '@hugeicons/core-free-icons'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import Icone from '@/components/Icone.vue'
import { nomDuCompte } from '@/lib/texte.js'
import * as mesure from './lib/mesure.js'
import { nombre } from '@/lib/nombres.js'
import { ideesDeQuestions, jeuxParTheme, totalDesJeux } from './lib/territoire.js'
import ZoneQuestion from './ZoneQuestion.vue'
import DialogueJeux from './donnees/DialogueJeux.vue'
import LienJeux from './donnees/LienJeux.vue'
import FaitsTerritoire from './FaitsTerritoire.vue'
import { formatDate } from '@/lib/dates.js'

/* L'accueil des questions : ce que l'assistant lit sur le territoire, la
 * question à poser, les dernières conversations de l'espace à rouvrir, ce qui
 * distingue le territoire de ceux de sa taille, et des idées de questions par
 * thème, posées sur de vrais lieux du territoire. */
defineProps({
  joints: { type: Array, default: () => [] },
  lecture: { type: Number, default: 0 },
})
const emit = defineEmits(['poser', 'outil', 'joindre', 'retirer', 'rouvrir'])
const question = defineModel({ type: String, default: '' })
const note = defineModel('note', { type: Boolean, default: false })
const web = defineModel('web', { type: Boolean, default: false })
const diagnostic = inject('diagnostic')
const { territoire, contour } = diagnostic.territoire
const { api, compte, equipe, perimetre } = diagnostic

const ICONES = { velo: BicycleIcon, marche: WalkingIcon, tc: Bus01Icon, securite: Alert02Icon, habitants: Home01Icon, espace: DatabaseIcon }
const themes = computed(() => ideesDeQuestions(territoire.value))
const theme = ref(themes.value[0]?.cle || '')
const idees = computed(() => themes.value.find((t) => t.cle === theme.value)?.questions || [])
// Tous les jeux de données lus, ceux de l'espace compris : leur nombre ouvre leur liste.
const groupes = computed(() => jeuxParTheme(territoire.value, { espace: true }))
const jeux = computed(() => totalDesJeux(groupes.value))
const listeJeux = ref(false)
const communes = computed(() => territoire.value?.donnees?.communes || contour.value?.features?.length || 0)
const ou = computed(() => (communes.value > 1 ? `les ${nombre(communes.value)} communes de ${territoire.value.nom}` : territoire.value.nom))

// Les dernières conversations (de l'espace, ou du visiteur de l'essai) : leur question la plus récente.
const recentes = ref([])
api.getDiagnosticQuestions({ limit: 30 }).then((lignes) => {
  const parConversation = new Map()
  for (const l of lignes) if (!parConversation.has(l.conversation_id)) parConversation.set(l.conversation_id, l)
  recentes.value = [...parConversation.values()].slice(0, 4)
}).catch(() => {})
const auteur = (l) => nomDuCompte(l.user_id, compte, equipe.value)

// Une idée ou un fait du territoire placé dans la question : la mesure dit ensuite s'il est parti tel quel ou retouché.
const zone = ref(null)
const placee = ref(null)
function placer(texte, origine, sujet) {
  question.value = texte
  placee.value = { texte, origine }
  mesure.questionPlacee(origine, sujet)
  zone.value?.focaliser()
}
const origine = (q) => (!placee.value ? 'typed' : q === placee.value.texte ? placee.value.origine : `${placee.value.origine}_edited`)
watch(question, (v) => { if (!v.trim()) placee.value = null })
defineExpose({ focaliser: () => zone.value?.focaliser() })
</script>

<template>
  <div class="flex flex-col gap-10">
    <header class="accueil-bloc flex flex-col gap-3">
      <h2 class="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Que voulez-vous savoir sur {{ territoire.nom }} ?</h2>
      <p class="max-w-xl text-[15px] leading-7 text-pretty text-muted-foreground">
        L'assistant lit
        <LienJeux @click="listeJeux = true">{{ nombre(jeux) }} jeux de données</LienJeux>
        sur {{ ou }}, et répond chiffres à l'appui, sur la carte.
      </p>
      <DialogueJeux v-model="listeJeux" :groupes="groupes" :nom="territoire.nom" />
    </header>

    <ZoneQuestion
      ref="zone" v-model="question" v-model:note="note" v-model:web="web" grande class="accueil-bloc" :joints="joints" :lecture="lecture"
      invite="Par exemple : où les cyclistes demandent-ils du stationnement autour de la gare ?"
      @envoyer="(q) => emit('poser', q, {}, origine(q))" @outil="emit('outil', $event)" @joindre="emit('joindre', $event)" @retirer="emit('retirer', $event)"
    />

    <div v-if="$slots.carte" class="accueil-bloc"><slot name="carte" /></div>

    <section v-if="recentes.length" class="accueil-bloc flex flex-col gap-3" aria-labelledby="titre-recentes">
      <h3 id="titre-recentes" class="text-sm font-medium">{{ perimetre.recentes }}</h3>
      <ItemGroup class="gap-2">
        <Item v-for="l in recentes" :key="l.id" as-child variant="outline" size="sm" class="bg-card">
          <button type="button" class="cursor-pointer text-left hover:bg-muted/60" data-recente @click="emit('rouvrir', l.conversation_id)">
            <ItemMedia variant="icon" class="size-9 rounded-full bg-muted"><Icone :icone="Clock01Icon" /></ItemMedia>
            <ItemContent class="min-w-0">
              <ItemTitle class="line-clamp-2 leading-snug font-normal">{{ l.question }}</ItemTitle>
              <ItemDescription>{{ [auteur(l) && `Posée par ${auteur(l)}`, formatDate(l.created_at)].filter(Boolean).join(', ') }}</ItemDescription>
            </ItemContent>
          </button>
        </Item>
      </ItemGroup>
    </section>

    <FaitsTerritoire v-if="territoire.faits?.length" class="accueil-bloc" :faits="territoire.faits" :nom="territoire.nom" @choisir="(f) => placer(f.question, 'fact', f.theme)" />

    <section v-if="themes.length" class="accueil-bloc flex flex-col gap-3" aria-labelledby="titre-idees">
      <div>
        <h3 id="titre-idees" class="text-sm font-medium">Idées de questions</h3>
        <p class="text-sm text-pretty text-muted-foreground">Posées sur des lieux du territoire. Un clic les place dans la question.</p>
      </div>
      <ToggleGroup v-model="theme" type="single" variant="outline" size="sm" :spacing="2" class="-mx-1 flex-wrap justify-start px-1" aria-label="Thème des idées">
        <ToggleGroupItem v-for="t in themes" :key="t.cle" :value="t.cle" class="rounded-full px-3 data-[state=on]:bg-foreground data-[state=on]:text-background">
          <Icone :icone="ICONES[t.cle]" />{{ t.titre }}
        </ToggleGroupItem>
      </ToggleGroup>
      <ul class="flex flex-col">
        <li v-for="q in idees" :key="q">
          <button
            type="button" data-idee
            class="group/idee flex w-full items-center gap-3 border-b py-3 text-left text-[15px] text-foreground/85 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            @click="placer(q, 'idea', theme)"
          >
            <span class="flex-1 text-pretty">{{ q }}</span>
            <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 text-muted-foreground transition-transform group-hover/idee:translate-x-0.5" />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
/* L'entrée de l'accueil : chaque bloc sort du flou à son tour (le geste du
 * Blur Reveal d'Inspira UI, repris du site vitrine). */
.accueil-bloc { animation: sortie-du-flou 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
.accueil-bloc:nth-child(2) { animation-delay: 0.08s; }
.accueil-bloc:nth-child(3) { animation-delay: 0.16s; }
.accueil-bloc:nth-child(n + 4) { animation-delay: 0.24s; }
@keyframes sortie-du-flou { from { opacity: 0; filter: blur(10px); transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .accueil-bloc { animation: none; } }
</style>
