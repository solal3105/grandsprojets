<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Skeleton } from '@/components/ui/skeleton'
import EcranEssai from './EcranEssai.vue'
import EtatEssai from './EtatEssai.vue'
import MarqueEssai from './MarqueEssai.vue'
import { demarrer, visiteur } from './visiteur.js'

/* Un territoire de l'essai : le visiteur s'ouvre d'abord (son témoin), puis
 * ses questions. Un lien de confirmation (`?confirmer=`) attend le geste du
 * visiteur (ConfirmationAdresse.vue) : il désigne l'essai à reprendre, et
 * l'ouvrir avant en créerait un autre pour rien. */
const route = useRoute()
const territoire = computed(() => route.params.territoire)
watch(() => route.query.confirmer, (jeton) => { if (!jeton) demarrer() }, { immediate: true })
</script>

<template>
  <EcranEssai v-if="visiteur.etat === 'pret'" :key="territoire" :territoire="territoire" />
  <div v-else class="flex h-svh flex-col">
    <header class="flex h-14 shrink-0 items-center gap-3 border-b px-2.5 md:px-4"><MarqueEssai /></header>
    <EtatEssai v-if="visiteur.etat === 'refuse' || visiteur.etat === 'erreur'" :etat="visiteur.etat === 'refuse' ? 'refuse' : 'ouverture'" :message="visiteur.message" class="flex-1" @relire="demarrer" />
    <div v-else class="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-14 sm:px-8" role="status" aria-label="Ouverture de l'essai">
      <Skeleton class="h-9 w-4/5" />
      <Skeleton class="h-5 w-3/5" />
      <Skeleton class="mt-6 h-28 w-full rounded-[1.75rem]" />
    </div>
  </div>
</template>
