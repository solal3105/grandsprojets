<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowDown01Icon, Layers01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import Icone from '@/components/Icone.vue'
import { couleurDeCle } from '../lib/carte.js'
import { bilanChargement, duree, objetsDe, texteChargement } from '../lib/chargement.js'
import { couchesDeDonnees } from '../lib/territoire.js'
import { nombre } from '../lib/texte.js'
import Flottant from './Flottant.vue'

/* Le cadre de la carte d'accueil. Pendant que le moteur lit le territoire :
 * l'étape en cours, l'avancement et la liste des couches, qui sert de
 * légende. Une fois prêt : le bilan, quelques secondes. Au repos : la liste
 * des données sur la carte, chacune avec sa case pour la montrer ou non. */
const props = defineProps({
  territoire: { type: Object, required: true },
  mode: { type: String, required: true },
  masquees: { type: Set, required: true },
  replie: { type: Boolean, default: false },
})
const emit = defineEmits(['basculer'])

const T = props.territoire
const nom = computed(() => T.territoire.value?.nom || '')
const entrees = computed(() => {
  const et = T.chargement.value, ap = T.apercu.value, layers = T.territoire.value?.layers || {}, cles = T.cles.value
  let xs = et?.plan
    ? et.plan.filter((s) => s.cle).map((s) => ({ k: s.cle, etape: s.k, n: objetsDe(s, ap, layers) }))
    : (cles.length ? cles : couchesDeDonnees(T.territoire.value).map(([k]) => k)).map((k) => ({ k, etape: `couche:${k}`, n: ap?.couches[k]?.n ?? layers[k]?.count ?? null }))
  xs = xs.filter((x) => x.n !== 0 && (!ap || ap.couches[x.k]?.f.length))
  if (props.mode === 'repos' && cles.length) xs.sort((a, b) => cles.indexOf(a.k) - cles.indexOf(b.k))
  if (ap?.voies) xs.push({ k: 'voies', etape: 'voies', n: et?.plan?.find((s) => s.k === 'voies')?.n ?? null, voies: true })
  return xs.map((x) => ({
    ...x,
    nom: x.voies ? 'Voies d\'OpenStreetMap' : layers[x.k]?.short || layers[x.k]?.label || x.k,
    couleur: x.voies ? '#a9a4bd' : T.couleurs.value[x.k] || couleurDeCle(x.k),
    ligne: x.voies || ap?.couches[x.k]?.g === 'lignes',
  }))
})

const av = computed(() => T.avance.value)
const etape = computed(() => texteChargement(T.chargement.value, av.value, { apercu: T.apercu.value, layers: T.territoire.value?.layers }))
const temps = computed(() => {
  const a = av.value
  if (!a) return ''
  return a.total && T.chargement.value?.prevu ? `${duree(a.ecoule)} sur environ ${duree(a.total)}` : duree(a.ecoule)
})
const bilan = computed(() => {
  const communes = T.territoire.value?.donnees?.communes || T.contour.value?.features?.length || 0
  return bilanChargement(T.chargement.value, { communes, apercu: T.apercu.value, layers: T.territoire.value?.layers })
})
const etatDe = (x) => {
  const p = av.value?.parts[x.etape] || 0
  return p >= 1 ? 'fait' : p > 0 ? 'en-cours' : 'attente'
}

const ouvert = ref(!props.replie)
watch(() => props.replie, (r) => { if (r) ouvert.value = false })
</script>

<template>
  <Flottant v-if="mode === 'charge' || mode === 'pret'" class="flex w-80 max-w-full flex-col gap-3 p-4" role="status" aria-live="polite" data-chargement>
    <div>
      <p class="font-medium">{{ mode === 'pret' ? `Les données de ${nom} sont prêtes` : `Je prépare ${nom}` }}</p>
      <p :class="['mt-0.5 text-pretty text-muted-foreground', mode === 'charge' && 'reflet']">{{ mode === 'pret' ? `${bilan} Posez votre question ou tracez une zone.` : etape }}</p>
    </div>
    <div v-if="mode === 'charge'" class="flex items-center gap-3">
      <Progress :model-value="(av?.global || 0) * 100" class="h-1.5" aria-label="Avancement de la lecture" />
      <span class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ temps }}</span>
    </div>
    <ul v-if="!replie" class="-mx-1 flex max-h-56 flex-col overflow-y-auto">
      <li v-for="x in entrees" :key="x.k" :class="['flex items-center gap-2.5 rounded-lg px-1 py-1 transition-opacity', mode === 'charge' && etatDe(x) === 'attente' && 'opacity-45']">
        <span :class="['shrink-0', x.ligne ? 'h-1 w-3 rounded-full' : 'size-2.5 rounded-full']" :style="{ background: x.couleur }" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate">{{ x.nom }}</span>
        <Icone v-if="mode === 'pret' || etatDe(x) === 'fait'" :icone="Tick02Icon" class="size-3.5 text-muted-foreground" />
        <span v-else-if="x.n" class="text-xs text-muted-foreground tabular-nums">{{ nombre(x.n) }}</span>
      </li>
    </ul>
  </Flottant>

  <Flottant v-else-if="mode === 'repos' && entrees.length" class="w-80 max-w-full p-1.5" data-legende-accueil>
    <Collapsible v-model:open="ouvert">
      <CollapsibleTrigger class="group/donnees flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
        <Icone :icone="Layers01Icon" class="size-4 text-muted-foreground" />
        <span class="flex-1 font-medium">Données sur la carte</span>
        <span class="text-xs text-muted-foreground tabular-nums">{{ entrees.length }}</span>
        <Icone :icone="ArrowDown01Icon" class="size-4 text-muted-foreground transition-transform group-data-[state=open]/donnees:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <ul class="flex max-h-64 flex-col overflow-y-auto px-1 pt-1">
          <li v-for="x in entrees" :key="x.k">
            <label class="flex cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1.5 hover:bg-muted/70">
              <Checkbox :model-value="!masquees.has(x.k)" :aria-label="`Montrer ${x.nom}`" @update:model-value="emit('basculer', x.k)" />
              <span :class="['shrink-0', x.ligne ? 'h-1 w-3 rounded-full' : 'size-2.5 rounded-full']" :style="{ background: x.couleur }" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">{{ x.nom }}</span>
              <span v-if="x.n" class="text-xs text-muted-foreground tabular-nums">{{ nombre(x.n) }}</span>
            </label>
          </li>
        </ul>
        <p class="px-2.5 pt-2 pb-1.5 text-xs leading-5 text-pretty text-muted-foreground">La carte montre un aperçu allégé de chaque couche. Les réponses lisent toutes les données.</p>
      </CollapsibleContent>
    </Collapsible>
  </Flottant>
</template>

<style scoped>
/* L'étape en cours brille doucement, comme une ligne qui s'écrit. */
.reflet {
  background: linear-gradient(90deg, var(--muted-foreground) 0%, var(--foreground) 50%, var(--muted-foreground) 100%) 0 0 / 200% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; animation: reflet 2.2s linear infinite;
}
@keyframes reflet { to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .reflet { animation: none; color: var(--muted-foreground); background: none; } }
</style>
