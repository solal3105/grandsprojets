<script setup>
import { ItemGroup } from '@/components/ui/item'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils.js'

/* Une liste de l'administration (projets, signalements, chantiers, villes) :
 * une carte dont les lignes sont des Item de shadcn-vue, séparées d'un
 * filet. Pendant la lecture, des lignes d'attente ; le slot `etat` prend la
 * place des lignes (liste vide, lecture en échec). */
const props = defineProps({
  chargement: { type: Boolean, default: false },
  lignes: { type: Number, default: 5 },
  etiquette: { type: String, default: undefined },
  class: { type: null, default: undefined },
})
</script>

<template>
  <div :class="cn('overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10', props.class)" :aria-busy="chargement">
    <div v-if="chargement" class="divide-y" aria-hidden="true">
      <div v-for="n in lignes" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-6">
        <Skeleton class="size-10 shrink-0 rounded-2xl" />
        <div class="flex-1 space-y-2">
          <Skeleton class="h-4 w-2/5" />
          <Skeleton class="h-3 w-1/4" />
        </div>
        <Skeleton class="hidden h-6 w-20 rounded-full sm:block" />
      </div>
    </div>
    <slot v-else-if="$slots.etat" name="etat" />
    <ItemGroup v-else :aria-label="etiquette" class="gap-0 *:rounded-none *:px-4 *:py-3.5 sm:*:px-6 *:not-last:border-b-border">
      <slot />
    </ItemGroup>
  </div>
</template>
