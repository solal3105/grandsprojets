<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'

/* Le Trophée idealCO d'Open Projets Chantiers, en une ligne sobre : la
 * statuette d'idealCO, le prix, puis avec qui il a été reçu. Le lien ouvre la
 * page du projet sur le site des Trophées. */
const BASE = import.meta.env.BASE_URL
</script>

<template>
  <a :href="t.lien" target="_blank" rel="noopener" class="group inline-flex items-center gap-3.5">
    <img :src="`${BASE}${t.statuette}`" alt="" width="243" height="467" decoding="async" class="h-11 w-auto shrink-0">
    <span class="flex flex-col leading-snug">
      <span class="flex items-center gap-1.5 text-petit font-semibold text-ink">
        {{ t.titre }}
        <Icone :icone="ArrowUpRight01Icon" class="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
      </span>
      <span class="text-legende text-ink-muted">{{ t.produit }}, {{ t.porteurCourt }}</span>
    </span>
  </a>
</template>
