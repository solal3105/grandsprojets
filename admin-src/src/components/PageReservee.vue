<script setup>
import { SquareLock02Icon } from '@hugeicons/core-free-icons'
import EnTete from './EnTete.vue'
import EtatVide from './EtatVide.vue'

/* Une page réservée ouverte par son adresse par un compte qui n'y a pas
 * droit : elle le dit, avec à qui s'adresser. `role` dit à qui elle est
 * réservée, comme dans le menu (cadre/sections.js) : aux administrateurs
 * (`admin`) ou aux super administrateurs (`global`). La base garde la même
 * règle, cette page n'en est que le miroir. */
defineProps({
  titre: { type: String, required: true },
  texte: { type: String, required: true },
  role: { type: String, default: 'global' },
})
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete :titre="titre" />
    <EtatVide seul :icone="SquareLock02Icon" :titre="role === 'admin' ? 'Page réservée aux administrateurs' : 'Page réservée aux super administrateurs'" :texte="texte" class="mt-8" />
  </div>
</template>
