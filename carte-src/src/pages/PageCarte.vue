<script setup>
import { shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import EcranCarte from '@/components/coque/EcranCarte.vue'
import EspaceIntrouvable from '@/components/coque/EspaceIntrouvable.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { lireEspace } from '@/lib/donnees/espace.js'

/* La carte d'un espace, à son adresse : on lit l'espace, puis son écran
 * prend toute la page. Passer à un autre espace refait l'écran entier. */
const route = useRoute()

// undefined : en lecture ; null : introuvable ; 'panne' : la base ne répond pas
const espace = shallowRef(undefined)
watch(() => route.params.ville, async (ville) => {
  if (espace.value?.ville === ville) return
  espace.value = undefined
  espace.value = await lireEspace(ville).catch(() => 'panne')
}, { immediate: true })
</script>

<template>
  <EspaceIntrouvable v-if="espace === null || espace === 'panne'" :panne="espace === 'panne'" />

  <div v-else-if="espace === undefined" class="fixed inset-0 bg-muted/40" aria-busy="true">
    <div class="absolute top-3 bottom-3 left-3 hidden w-[408px] flex-col gap-4 rounded-[28px] bg-background/80 p-5 md:flex">
      <div class="flex items-center gap-3"><Skeleton class="size-9 rounded-xl" /><Skeleton class="h-4 w-40" /></div>
      <Skeleton class="h-11 rounded-full" />
      <Skeleton class="mt-4 h-7 w-48" />
      <Skeleton v-for="i in 6" :key="i" class="h-16 rounded-2xl" />
    </div>
  </div>

  <EcranCarte v-else :key="espace.ville" :espace="espace" />
</template>
