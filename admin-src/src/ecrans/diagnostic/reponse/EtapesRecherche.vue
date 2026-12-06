<script setup>
import { computed, inject, ref, watch } from 'vue'
import { useNow } from '@vueuse/core'
import {
  ArrowDown01Icon, CalculatorIcon, Download04Icon, Globe02Icon, ListViewIcon, MapsIcon, MapsLocation01Icon, PencilEdit02Icon, RankingIcon, Route01Icon, TextIcon,
} from '@hugeicons/core-free-icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { etapeEnCours, etapesDe } from '../lib/etapes.js'
import { duree } from '../lib/chargement.js'
import { pluriel } from '@/lib/nombres.js'

/* Ce que fait l'assistant avant de répondre, une ligne par geste, dite à la
 * première personne. Ouvert pendant la recherche, avec l'étape en cours et le
 * temps écoulé ; replié en une ligne une fois la réponse écrite. */
const props = defineProps({ echange: { type: Object, required: true } })
const { territoire } = inject('diagnostic')

const ICONES = {
  zone: MapsLocation01Icon, trajet: Route01Icon, liste: ListViewIcon, calcul: CalculatorIcon, classement: RankingIcon, carte: MapsIcon,
  lecture: TextIcon, redaction: PencilEdit02Icon, web: Globe02Icon, chargement: Download04Icon,
}
// La réponse, relue à chaque paquet d'événements : `r` n'est pas réactif, `v` l'est.
const r = () => { void props.echange.v; return props.echange.r }
const etapes = computed(() => etapesDe(r().events, territoire.noms.value.nom))
const termine = computed(() => r().termine)
const ecrit = computed(() => Boolean(r().brouillon) && !termine.value)
const enCours = computed(() => (termine.value || ecrit.value ? null : etapeEnCours(r().events)))

const maintenant = useNow({ interval: 1000 })
const ecoule = computed(() => (r().finiLe ?? (termine.value ? r().creeLe : maintenant.value.getTime())) - r().creeLe)
const resume = computed(() => {
  const n = etapes.value.length, etapesTexte = pluriel(n, 'étape', 'étapes')
  if (r().arretee) return n ? `Recherche arrêtée après ${etapesTexte}` : 'Recherche arrêtée'
  if (r().erreur) return n ? `Recherche interrompue après ${etapesTexte}` : 'Recherche interrompue'
  if (termine.value) return r().finiLe ? `Recherche en ${etapesTexte}, ${duree(ecoule.value)}` : `Recherche en ${etapesTexte}`
  if (ecrit.value) return `Recherche faite en ${etapesTexte}, j'écris la réponse`
  return `Je cherche, ${duree(ecoule.value)}`
})

const ouvert = ref(!termine.value)
watch(termine, (t) => { if (t) ouvert.value = false })
</script>

<template>
  <Collapsible v-model:open="ouvert" data-etapes>
    <CollapsibleTrigger class="group/etapes inline-flex items-center gap-2 rounded-full py-1 pr-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
      <Spinner v-if="!termine" class="size-3.5 text-foreground" />
      <span class="tabular-nums">{{ resume }}</span>
      <Icone :icone="ArrowDown01Icon" class="size-3.5 transition-transform group-data-[state=open]/etapes:rotate-180" />
    </CollapsibleTrigger>
    <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
      <TransitionGroup tag="ol" class="relative mt-2 flex flex-col gap-0.5 pl-1" enter-from-class="opacity-0 -translate-y-1 blur-[2px]" enter-active-class="transition duration-300 ease-out">
        <li v-for="(x, i) in etapes" :key="i" class="relative flex items-start gap-3 py-1 text-sm">
          <span v-if="i < etapes.length - 1 || enCours" class="absolute top-7 bottom-[-0.375rem] left-[11px] w-px bg-border" aria-hidden="true" />
          <span class="relative grid size-6 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
            <Icone :icone="ICONES[x.nature] || CalculatorIcon" class="size-3.5" />
          </span>
          <span class="pt-0.5 leading-snug text-muted-foreground">{{ x.texte }}</span>
        </li>
        <li v-if="enCours" key="en-cours" class="relative flex items-start gap-3 py-1 text-sm" aria-live="polite">
          <span class="relative grid size-6 shrink-0 place-items-center rounded-full bg-foreground/8 text-foreground"><Spinner class="size-3.5" /></span>
          <span class="pt-0.5 leading-snug text-foreground">{{ enCours }}</span>
        </li>
      </TransitionGroup>
    </CollapsibleContent>
  </Collapsible>
</template>
