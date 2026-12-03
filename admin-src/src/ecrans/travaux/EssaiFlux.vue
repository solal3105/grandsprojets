<script setup>
import { computed } from 'vue'
import { Alert02Icon, Calendar03Icon, CheckmarkCircle02Icon, Location01Icon, MapsLocation01Icon } from '@hugeicons/core-free-icons'
import { Skeleton } from '@/components/ui/skeleton'
import Icone from '@/components/Icone.vue'
import MiniCarte from '@/components/MiniCarte.vue'
import { etatDe } from './etat.js'

/* Ce que donne un flux avant qu'on l'enregistre : combien de chantiers, ce
 * que la carte publique pourra en dire (dates, adresse, emplacement), les
 * premiers chantiers et leur carte. Un flux illisible est dit avec sa cause
 * et ce qu'on peut vérifier. */
const props = defineProps({
  geo: { type: Object, default: null },
  chantiers: { type: Array, default: () => [] },
  erreur: { type: String, default: '' },
  chargement: { type: Boolean, default: false },
  couleur: { type: String, default: '' },
})

const total = computed(() => props.chantiers.length)
const part = (n) => (total.value ? `${n.toLocaleString('fr-FR')} sur ${total.value.toLocaleString('fr-FR')}` : '0')
const mesures = computed(() => {
  const l = props.chantiers
  return [
    { cle: 'emplacement', icone: MapsLocation01Icon, libelle: 'Placés sur la carte', valeur: l.filter((c) => c.geometrie).length },
    { cle: 'dates', icone: Calendar03Icon, libelle: 'Avec leurs dates', valeur: l.filter((c) => c.date_debut || c.date_fin).length },
    { cle: 'adresse', icone: Location01Icon, libelle: 'Avec une adresse', valeur: l.filter((c) => c.localisation).length },
  ].map((m) => ({ ...m, texte: part(m.valeur), complet: m.valeur === total.value }))
})
const exemples = computed(() => props.chantiers.slice(0, 3))
</script>

<template>
  <div id="twc-essai" aria-live="polite">
    <div v-if="chargement" class="grid gap-3 rounded-3xl bg-input/30 p-4" aria-busy="true">
      <Skeleton class="h-5 w-48" />
      <Skeleton class="h-36 w-full rounded-2xl" />
    </div>

    <div v-else-if="erreur" class="flex items-start gap-3 rounded-3xl bg-destructive/5 p-4 text-sm ring-1 ring-destructive/15">
      <Icone :icone="Alert02Icon" class="mt-0.5 size-4 shrink-0 text-destructive" />
      <div class="grid gap-1 text-pretty">
        <p class="font-medium">Le flux ne s'est pas lu : {{ erreur }}.</p>
        <p class="text-muted-foreground">Vérifiez que l'adresse s'ouvre dans votre navigateur, qu'elle rend un fichier GeoJSON et que le service autorise sa lecture depuis un autre site. Enregistré tel quel, il laisserait la carte publique sans chantier.</p>
      </div>
    </div>

    <div v-else-if="geo" class="overflow-hidden rounded-3xl ring-1 ring-foreground/8">
      <div class="grid gap-4 p-4 sm:p-5">
        <p class="flex items-center gap-2 text-sm font-medium">
          <Icone :icone="CheckmarkCircle02Icon" class="size-4.5 text-success" />
          Le flux répond : {{ total.toLocaleString('fr-FR') }} {{ total > 1 ? 'chantiers' : 'chantier' }}.
        </p>
        <ul class="grid gap-2 sm:grid-cols-3">
          <li v-for="m in mesures" :key="m.cle" :data-mesure="m.cle" class="flex items-center gap-2.5 rounded-2xl bg-muted/60 px-3 py-2.5">
            <Icone :icone="m.icone" :class="['size-4 shrink-0', m.complet ? 'text-success' : 'text-warning']" />
            <span class="grid text-xs leading-tight">
              <span class="text-muted-foreground">{{ m.libelle }}</span>
              <span class="font-semibold tabular-nums">{{ m.texte }}</span>
            </span>
          </li>
        </ul>
        <ul v-if="exemples.length" class="grid gap-1.5 text-sm" aria-label="Premiers chantiers du flux">
          <li v-for="c in exemples" :key="c.id" class="flex min-w-0 items-center gap-2">
            <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: etatDe(c.etat).trait }" aria-hidden="true" />
            <span class="truncate">{{ c.name || 'Chantier sans nom' }}</span>
            <span v-if="c.localisation" class="hidden truncate text-muted-foreground sm:inline">· {{ c.localisation }}</span>
          </li>
        </ul>
      </div>
      <MiniCarte v-if="mesures[0].valeur" :geojson="geo" :couleur="couleur" aplat etiquette="Les chantiers du flux sur la carte de l'espace" class="h-48 w-full sm:h-56" />
    </div>
  </div>
</template>
