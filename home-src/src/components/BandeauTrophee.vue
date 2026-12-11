<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'

/* Le bandeau d'encre en tête de chaque page du site, au-dessus du menu : le
 * Trophée idealCO d'Open Projets Chantiers, avec la statuette d'idealCO. Il
 * mène à la bannière de la page Chantiers, qui raconte le prix. L'en-tête le
 * fait glisser hors de l'écran dès qu'on fait défiler la page. */
const BASE = import.meta.env.BASE_URL
</script>

<template>
  <router-link
    :to="{ path: '/chantiers', hash: `#${t.ancre}` }"
    class="group flex h-9 items-center justify-center gap-2.5 bg-ink px-4 text-legende text-white/75 transition-colors hover:text-white"
  >
    <img :src="`${BASE}${t.statuette}`" alt="" width="243" height="467" class="h-6 w-auto shrink-0" />
    <span class="truncate">
      <span class="font-medium text-white sm:hidden">{{ t.titre }}</span>
      <span class="hidden sm:inline"><span class="font-medium text-white">{{ t.produit }}</span> est {{ t.mention }}, {{ t.porteur }}</span>
    </span>
    <Icone :icone="ArrowRight02Icon" class="hidden h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 sm:block" />
  </router-link>
</template>
