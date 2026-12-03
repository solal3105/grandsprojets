<script setup>
import { inject } from 'vue'
import { Clock01Icon } from '@hugeicons/core-free-icons'
import EtatVide from '@/components/EtatVide.vue'
import { authorLabel, changeLabel } from '@admin/sections/referencement/model.js'

/* Les derniers changements, tenus par la base (city_indexing_log) : quand,
 * quel espace, dans quel sens et par qui. `noms` donne le nom de chaque code. */
defineProps({
  entrees: { type: Array, required: true },
  noms: { type: Map, required: true },
  erreur: { type: Boolean, default: false },
})
const { formatDateTime } = inject('contexte')
</script>

<template>
  <section aria-labelledby="idx-log-title" class="mt-12">
    <h2 id="idx-log-title" class="font-heading text-lg font-semibold tracking-tight">Derniers changements</h2>
    <div class="mt-4 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10">
      <p v-if="erreur" class="px-6 py-5 text-sm text-muted-foreground">Les derniers changements ne se sont pas chargés. Rechargez la page pour les voir.</p>
      <EtatVide
        v-else-if="!entrees.length"
        :icone="Clock01Icon"
        titre="Aucun changement pour l'instant"
        texte="Chaque espace proposé aux moteurs ou retiré des moteurs paraîtra ici, avec la date et l'auteur du changement."
      />
      <ol v-else id="idx-log" class="divide-y">
        <li v-for="x in entrees" :key="x.id" :data-ville="x.ville" class="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4 sm:px-6">
          <span class="shrink-0 text-xs text-muted-foreground tabular-nums sm:w-44">{{ formatDateTime(x.changed_at) }}</span>
          <span class="min-w-0 text-sm text-pretty">
            <span class="font-medium">{{ noms.get(x.ville) || x.ville }}</span>
            {{ changeLabel(x.indexable) }} {{ authorLabel(x.changed_by_email) }}
          </span>
        </li>
      </ol>
    </div>
  </section>
</template>
