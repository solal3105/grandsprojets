<script setup>
import { ScanIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { TEINTES } from '@/cadre/sections.js'
import { PRESENTATION } from './liens.js'

/* Open Projets, puis Diagnostic terrain : le logo mène au site, le nom du
 * module à sa présentation. `compacte` ne garde que les logos (téléphone). */
defineProps({ compacte: { type: Boolean, default: false } })
// Servis par le site, hors du paquet de l'administration (comme dans son menu)
const LOGO = '/img/logos/square_color.png'
const LOGO_SOMBRE = '/img/logos/square_white-4.png'
</script>

<template>
  <div class="flex min-w-0 items-center gap-1.5">
    <a href="/" class="flex shrink-0 items-center gap-2 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open Projets, aller au site">
      <img :src="LOGO" alt="" class="size-8 object-contain dark:hidden">
      <img :src="LOGO_SOMBRE" alt="" class="hidden size-8 object-contain dark:block">
      <span v-if="!compacte" class="font-heading text-[0.95rem] font-semibold tracking-tight max-sm:hidden">Open Projets</span>
    </a>
    <span class="mx-1 h-5 w-px shrink-0 bg-border max-sm:hidden" aria-hidden="true" />
    <a :href="PRESENTATION" class="flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Diagnostic terrain, découvrir le module">
      <span :class="['flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4', TEINTES.diagnostic]" aria-hidden="true"><Icone :icone="ScanIcon" /></span>
      <span v-if="!compacte" class="truncate text-[0.95rem] font-medium">Diagnostic terrain</span>
    </a>
  </div>
</template>
