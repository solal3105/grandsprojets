<script setup>
import { computed, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  Alert02Icon, ArrowRight01Icon, BicycleIcon, Bus01Icon, FlashIcon, Home01Icon, PlayIcon, WalkingIcon,
} from '@hugeicons/core-free-icons'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { territoire, themes } from '@/data/territoire.js'
import { etapesDe } from './rejeu.js'
import ZoneQuestion from './ZoneQuestion.vue'

/* L'accueil du diagnostic : une question à poser, des réponses déjà écrites à
 * rouvrir et des idées de questions par thème, rédigées pour ce territoire. */
defineProps({
  enregistrements: { type: Array, default: () => [] },
})
const emit = defineEmits(['poser', 'rejouer', 'outil'])
const question = defineModel({ type: String, default: '' })

const ICONES = { velo: BicycleIcon, marche: WalkingIcon, tc: Bus01Icon, securite: Alert02Icon, habitants: Home01Icon, energie: FlashIcon }
const theme = ref('velo')
const questions = computed(() => themes.find((t) => t.cle === theme.value)?.questions || [])
const jeux = Object.keys(territoire.couches).length + territoire.nationaux.length
const zone = ref(null)

function choisir(q) {
  question.value = q
  zone.value?.focaliser()
}
const themeDe = (q) => (/vélo|cycl/i.test(q) ? 'velo' : /piéton|écoliers/i.test(q) ? 'marche' : 'securite')
</script>

<template>
  <div class="flex flex-col gap-10">
    <header class="accueil-titre flex flex-col gap-3">
      <h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Que voulez-vous savoir sur le territoire ?</h1>
      <p class="max-w-xl text-[15px] leading-7 text-muted-foreground text-pretty">
        L'assistant lit {{ jeux }} jeux de données sur les {{ territoire.communes }} communes de {{ territoire.nom }}, et répond chiffres à l'appui, sur la carte.
      </p>
    </header>

    <ZoneQuestion ref="zone" v-model="question" grande class="accueil-question" invite="Par exemple : où les cyclistes demandent-ils du stationnement autour de la gare ?" @envoyer="emit('poser', $event)" @outil="emit('outil', $event)" />

    <section class="accueil-bloc flex flex-col gap-3" aria-labelledby="titre-enregistrees">
      <div>
        <h2 id="titre-enregistrees" class="text-sm font-medium">Réponses enregistrées</h2>
        <p class="text-sm text-muted-foreground text-pretty">Trois vraies réponses du moteur sur Grenoble, rejouées en accéléré. Le compteur garde leur durée réelle.</p>
      </div>
      <ItemGroup class="gap-2">
        <Item v-for="e in enregistrements" :key="e.id" as-child variant="outline" size="sm" class="bg-card">
          <button type="button" class="cursor-pointer text-left hover:bg-muted/60" @click="emit('rejouer', e)">
            <ItemMedia variant="icon" class="size-9 rounded-full bg-muted">
              <HugeiconsIcon :icon="ICONES[themeDe(e.question)]" />
            </ItemMedia>
            <ItemContent class="min-w-0">
              <ItemTitle class="line-clamp-2 leading-snug font-normal">{{ e.question }}</ItemTitle>
              <ItemDescription>{{ etapesDe(e.events).length }} étapes de recherche, {{ Math.round(e.ms / 1000) }} s</ItemDescription>
            </ItemContent>
            <ItemActions>
              <HugeiconsIcon :icon="PlayIcon" class="size-4 text-muted-foreground" />
            </ItemActions>
          </button>
        </Item>
      </ItemGroup>
    </section>

    <section class="accueil-bloc flex flex-col gap-3" aria-labelledby="titre-idees">
      <div>
        <h2 id="titre-idees" class="text-sm font-medium">Idées de questions</h2>
        <p class="text-sm text-muted-foreground text-pretty">Rédigées par l'assistant pour ce territoire. Un clic les place dans la question.</p>
      </div>
      <ToggleGroup v-model="theme" type="single" variant="outline" size="sm" :spacing="2" class="-mx-1 flex-wrap justify-start px-1" aria-label="Thème">
        <ToggleGroupItem v-for="t in themes" :key="t.cle" :value="t.cle" class="rounded-full px-3 data-[state=on]:bg-foreground data-[state=on]:text-background">
          <HugeiconsIcon :icon="ICONES[t.cle]" />{{ t.titre }}
        </ToggleGroupItem>
      </ToggleGroup>
      <ul class="flex flex-col">
        <li v-for="q in questions" :key="q">
          <button
            type="button"
            class="group/idee flex w-full items-center gap-3 border-b py-3 text-left text-[15px] text-foreground/85 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            @click="choisir(q)"
          >
            <span class="flex-1 text-pretty">{{ q }}</span>
            <HugeiconsIcon :icon="ArrowRight01Icon" class="size-4 shrink-0 text-muted-foreground transition-transform group-hover/idee:translate-x-0.5" />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
/* L'entrée de l'accueil : chaque bloc sort du flou à son tour (le geste du
 * Blur Reveal d'Inspira UI, repris sur le site vitrine). */
.accueil-titre, .accueil-question, .accueil-bloc { animation: sortie-du-flou 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
.accueil-question { animation-delay: 0.08s; }
.accueil-bloc { animation-delay: 0.16s; }
.accueil-bloc + .accueil-bloc { animation-delay: 0.24s; }
@keyframes sortie-du-flou { from { opacity: 0; filter: blur(10px); transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .accueil-titre, .accueil-question, .accueil-bloc { animation: none; } }
</style>
