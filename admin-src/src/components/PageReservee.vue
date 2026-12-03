<script setup>
import { SquareLock02Icon } from '@hugeicons/core-free-icons'
import EnTete from './EnTete.vue'
import EtatVide from './EtatVide.vue'

/* Une page des super administrateurs ouverte par son adresse par un autre
 * compte : elle le dit, avec à qui s'adresser. La base garde la même règle,
 * cette page n'en est que le miroir. */
defineProps({
  titre: { type: String, required: true },
  texte: { type: String, required: true },
})
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete :titre="titre" />
    <EtatVide seul :icone="SquareLock02Icon" titre="Page réservée aux super administrateurs" :texte="texte" class="mt-8" />
  </div>
</template>
