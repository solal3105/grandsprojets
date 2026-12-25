<script setup>
import IconeModule from '@/components/IconeModule.vue'
import { PRESENTATION } from './liens.js'

/* Open Projets, puis Diagnostic terrain : le logo mène au site, le nom du
 * module à sa présentation. `compacte` ne garde que les logos (téléphone). */
defineProps({ compacte: { type: Boolean, default: false } })
</script>

<template>
  <div class="flex min-w-0 items-center gap-1.5">
    <a href="/" class="flex shrink-0 items-center gap-2 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open Projets, aller au site">
      <IconeModule module="open-projets" class="size-8" />
      <span v-if="!compacte" class="font-heading text-[0.95rem] font-semibold tracking-tight max-sm:hidden">Open Projets</span>
    </a>
    <span class="mx-1 h-5 w-px shrink-0 bg-border max-sm:hidden" aria-hidden="true" />
    <a :href="PRESENTATION" class="flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Diagnostic terrain, découvrir le module">
      <IconeModule module="diagnostic" class="size-8" />
      <span v-if="!compacte" class="truncate text-[0.95rem] font-medium">Diagnostic terrain</span>
    </a>
  </div>
</template>
