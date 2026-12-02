<script setup>
import { computed, ref } from 'vue'
import { CalendarClock, CheckCircle2, Construction, Plus, Upload } from 'lucide-vue-next'
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import Bouton from '@console/ui/Bouton.vue'
import Chiffre from '@console/ui/Chiffre.vue'
import EnTete from '@console/ui/EnTete.vue'
import Pastille from '@console/ui/Pastille.vue'
import Segments from '@console/ui/Segments.vue'
import { chantiers } from '../donnees.js'

// La frise couvre décembre : un chantier y est une barre de son premier à son dernier jour.
// La maquette se place au vendredi 11 décembre (jour 10, compté depuis 0).
const JOURS = 31
const AUJOURDHUI = 10
// Les repères trop proches du jour courant cèdent la place à son étiquette.
const REPERES = [0, 6, 13, 20, 27].filter((j) => Math.abs(j - AUJOURDHUI) > 3)
const filtre = ref('tous')
const visibles = computed(() => chantiers.filter((c) => filtre.value === 'tous' || c.etat === filtre.value))
const etats = {
  cours: { libelle: 'En cours', barre: 'bg-mod-travaux', pastille: 'encre' },
  venir: { libelle: 'À venir', barre: 'bg-mod-travaux/35', pastille: 'neutre' },
  fini: { libelle: 'Terminé', barre: 'bg-black/15 dark:bg-white/20', pastille: 'neutre' },
}
const filtres = [
  { valeur: 'tous', libelle: 'Tous' },
  { valeur: 'cours', libelle: 'En cours' },
  { valeur: 'venir', libelle: 'À venir' },
  { valeur: 'fini', libelle: 'Terminés' },
]
const pct = (j) => `${(j / JOURS) * 100}%`
</script>

<template>
  <div class="mx-auto max-w-[1080px]">
    <EnTete chapeau="Travaux du quotidien" titre="Travaux." suite="Ce que les riverains doivent savoir." texte="Chaque chantier saisi ici s'affiche sur la carte des travaux, avec ses dates et la gêne prévue.">
      <Bouton variante="contour"><Upload class="h-4 w-4" aria-hidden="true" /> Importer un fichier</Bouton>
      <Bouton><Plus class="h-4 w-4" aria-hidden="true" /> Nouveau chantier</Bouton>
    </EnTete>

    <div class="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
      <Chiffre :valeur="3" libelle="chantiers en cours" :icone="Construction" ton="text-mod-travaux" halo="rgba(180,83,9,0.12)" />
      <Chiffre :valeur="2" libelle="à venir ce mois-ci" :icone="CalendarClock" />
      <Chiffre :valeur="1" libelle="terminé cette semaine" :icone="CheckCircle2" />
    </div>

    <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Segments v-model="filtre" :options="filtres" etiquette="Filtrer par état" />
      <p class="text-[13px] text-ink-muted dark:text-white/60">Décembre 2026</p>
    </div>

    <CardSpotlight gradient-color="rgba(180,83,9,0.06)" :gradient-size="420" class="mt-4 rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte">
      <!-- Axe des jours -->
      <div class="hidden border-b border-line px-5 pb-3 pt-4 sm:grid sm:grid-cols-[44%_1fr] dark:border-white/[0.06]">
        <p class="text-[12px] font-medium text-ink-muted dark:text-white/60">Chantier</p>
        <div class="relative h-5">
          <span v-for="j in REPERES" :key="j" class="absolute top-0 -translate-x-1/2 text-[11px] tabular-nums text-ink-muted dark:text-white/50" :style="{ left: pct(j + 0.5) }">{{ j + 1 }} déc.</span>
          <span class="absolute -top-0.5 -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium text-white dark:bg-white dark:text-ink" :style="{ left: pct(AUJOURDHUI + 0.5) }">Aujourd'hui</span>
        </div>
      </div>
      <ul class="divide-y divide-line dark:divide-white/[0.06]">
        <li v-for="c in visibles" :key="c.id" class="grid gap-3 px-4 py-4 sm:grid-cols-[44%_1fr] sm:items-center sm:gap-0 sm:px-5">
          <div class="min-w-0 sm:pr-6">
            <p class="truncate text-[15px] font-medium">{{ c.nom }}</p>
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Pastille :ton="etats[c.etat].pastille">{{ etats[c.etat].libelle }}</Pastille>
              <span class="truncate text-[12px] text-ink-muted dark:text-white/60">{{ c.lieu }}</span>
            </div>
          </div>
          <div>
            <div class="relative h-7 rounded-full bg-paper dark:bg-white/[0.04]">
              <div class="absolute inset-y-1 rounded-full" :class="etats[c.etat].barre" :style="{ left: pct(c.debut), width: pct(c.fin + 1 - c.debut) }" />
              <div class="absolute -inset-y-1 w-px bg-ink/50 dark:bg-white/50" :style="{ left: pct(AUJOURDHUI + 0.5) }" aria-hidden="true" />
            </div>
            <p class="mt-1.5 text-[12px] text-ink-muted dark:text-white/60">Du {{ c.debut + 1 }} au {{ c.fin + 1 }} décembre, {{ c.gene }}.</p>
          </div>
        </li>
      </ul>
    </CardSpotlight>
  </div>
</template>
