<script setup>
import { shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EcranCarte from '@/components/coque/EcranCarte.vue'
import EspaceIntrouvable from '@/components/coque/EspaceIntrouvable.vue'
import Tiroir from '@/components/coque/Tiroir.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { useTelephone } from '@/composables/ecran.js'
import { estCodeVille, lireEspace } from '@/lib/donnees/espace.js'
import { lireReglage, lireSignalements } from '@/lib/donnees/participer.js'
import { lireProjets, lireTraces } from '@/lib/donnees/projets.js'

/* La carte d'un espace, à son adresse : on lit l'espace, puis son écran
 * prend toute la page. Passer à un autre espace refait l'écran entier. */
const route = useRoute()
const router = useRouter()
const telephone = useTelephone()

// Ce que lit le module ouvert part avec l'espace, sans l'attendre : chaque
// lecture est faite une fois par visite, la vue reçoit celle déjà en route
const PRECHARGER = {
  carte: (ville) => [lireProjets(ville), lireTraces(ville)],
  participer: (ville) => [lireReglage(ville), lireSignalements(ville)],
}

// undefined : en lecture ; null : introuvable ; 'panne' : la base ne répond pas
const espace = shallowRef(undefined)
watch([() => route.params.ville, () => route.params.module], async ([ville, module]) => {
  // On quitte la carte pour une fiche : la page de la carte s'en va
  if (route.name !== 'carte') return
  // Le code d'un espace s'écrit en minuscules, comme l'edge et la page de la
  // ville le lisent : /ville/Besancon/carte devient /ville/besancon/carte
  if (ville !== ville.toLowerCase() || module !== module.toLowerCase()) {
    router.replace({ name: 'carte', params: { ville: ville.toLowerCase(), module: module.toLowerCase() }, query: route.query, hash: route.hash })
    return
  }
  if (espace.value?.ville === ville) return
  espace.value = undefined
  // La vue dira elle-même une lecture en échec
  if (estCodeVille(ville)) PRECHARGER[route.params.module]?.(ville).forEach((p) => p.catch(() => {}))
  espace.value = await lireEspace(ville).catch(() => 'panne')
}, { immediate: true })
</script>

<template>
  <EspaceIntrouvable v-if="espace === null || espace === 'panne'" :panne="espace === 'panne'" />

  <!-- En lecture : la place du panneau, à gauche sur ordinateur, en tiroir sur téléphone, sous la barre de l'espace -->
  <div v-else-if="espace === undefined" class="fixed inset-0 bg-muted/40" aria-busy="true">
    <div v-if="!telephone" class="absolute top-3 bottom-3 left-3 flex w-[408px] flex-col gap-4 rounded-[28px] bg-background/80 p-5">
      <div class="flex items-center gap-3"><Skeleton class="size-9 rounded-xl" /><Skeleton class="h-4 w-40" /></div>
      <Skeleton class="h-11 rounded-full" />
      <Skeleton class="mt-4 h-7 w-48" />
      <Skeleton v-for="i in 6" :key="i" class="h-16 rounded-2xl" />
    </div>
    <template v-else>
      <div class="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex h-12 items-center gap-3 rounded-full bg-background/80 px-4">
        <Skeleton class="size-7 rounded-lg" /><Skeleton class="h-4 w-36" />
      </div>
      <Tiroir inert>
        <template #entete><Skeleton class="h-10 rounded-full" /></template>
        <div class="space-y-3 px-5 pt-2">
          <Skeleton class="h-7 w-40" />
          <Skeleton v-for="i in 4" :key="i" class="h-16 rounded-2xl" />
        </div>
      </Tiroir>
    </template>
  </div>

  <EcranCarte v-else :key="espace.ville" :espace="espace" />
</template>
