<script setup>
import { computed } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'

/* L'objet cliqué sur la carte : sa couche, son intitulé et ses champs lisibles.
 * Les champs techniques du moteur (référence, zones, couche) restent cachés. */
const props = defineProps({
  objet: { type: Object, required: true }, // { couche, proprietes }
})
const emit = defineEmits(['fermer'])

const CACHES = new Set(['ref', 'layer', 'categorie', 'zone', 'text', 'nom', 'name', 'project_name', 'chantier_id', 'uai', 'rang'])
const LIBELLES = {
  gravite: 'Gravité', date: 'Date', heure: 'Heure', lumiere: 'Lumière', annee: 'Année', type: 'Type', nature: 'Nature', statut: 'Statut',
  adresse: 'Adresse', commune: 'Commune', capacity: 'Places', covered: 'Couvert', genre: 'Genre', espece: 'Espèce', stade: 'Stade',
  annee_plantation: 'Plantation', accidents: 'Accidents à 150 m', accidents_velo: 'Dont vélo', points_noirs: 'Points à améliorer',
  stationnement: 'Demandes de stationnement', crossing: 'Traversée', bicycle_parking: 'Modèle', lignes: 'Lignes', passages_par_jour: 'Passages par jour',
  meteo: 'Météo', intersection: 'Lieu', pietons: 'Piétons impliqués', vitesse_maximale: 'Vitesse autorisée', age_pieton: 'Âge du piéton',
}
const VALEURS = { no: 'non', yes: 'oui', traffic_signals: 'avec feux', uncontrolled: 'sans feux', unmarked: 'sans marquage', marked: 'marquée', stands: 'arceaux' }

const titre = computed(() => {
  const p = props.objet.proprietes
  return p.nom || p.name || String(p.text || '').split(' · ')[0] || props.objet.couche
})
const champs = computed(() => Object.entries(props.objet.proprietes)
  .filter(([k, v]) => !CACHES.has(k) && LIBELLES[k] && v !== '' && v !== null && typeof v !== 'object' && !(k === 'commune' && /^\d{5}$/.test(v)))
  .slice(0, 7)
  .map(([k, v]) => [LIBELLES[k], VALEURS[v] || v]))
const couche = computed(() => String(props.objet.couche || '').replace(/\s*\(.*\)$/, ''))
</script>

<template>
  <div class="max-w-[calc(100%-1.5rem)] rounded-3xl bg-background/95 p-4 text-sm shadow-md ring-1 ring-foreground/5 backdrop-blur-xl">
    <div class="flex items-start gap-3">
      <div class="min-w-0 flex-1">
        <p class="text-xs text-muted-foreground">{{ couche }}</p>
        <p class="mt-0.5 font-medium leading-snug text-balance">{{ titre }}</p>
      </div>
      <Button size="icon-xs" variant="ghost" class="-mt-1 -mr-1.5" aria-label="Fermer la fiche" @click="emit('fermer')">
        <HugeiconsIcon :icon="Cancel01Icon" />
      </Button>
    </div>
    <dl v-if="champs.length" class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t pt-3">
      <template v-for="[k, v] in champs" :key="k">
        <dt class="text-muted-foreground">{{ k }}</dt>
        <dd class="text-right font-medium tabular-nums">{{ v }}</dd>
      </template>
    </dl>
  </div>
</template>
