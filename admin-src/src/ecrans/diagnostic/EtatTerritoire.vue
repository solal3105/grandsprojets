<script setup>
import { inject } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'

/* Ce que montre la conversation, ou la page des données, tant que le
 * territoire de l'assistant se lit : l'attente, puis le réveil du service
 * quand la première lecture n'a pas abouti. Les cas où l'assistant ne peut pas
 * répondre prennent toute la page (EtatDiagnostic.vue). */
const { territoire } = inject('diagnostic')
const { etat } = territoire
</script>

<template>
  <div class="flex flex-col gap-4" role="status" :aria-label="etat === 'reveil' ? 'L\'assistant se prépare' : 'Lecture du territoire'">
    <p v-if="etat === 'reveil'" data-etat="reveil" class="flex items-center gap-2.5 text-sm text-muted-foreground">
      <Spinner class="size-4" />L'assistant se prépare : sa première lecture du territoire prend quelques secondes de plus.
    </p>
    <Skeleton class="h-9 w-4/5" />
    <Skeleton class="h-5 w-3/5" />
    <Skeleton class="mt-6 h-28 w-full rounded-[1.75rem]" />
  </div>
</template>
