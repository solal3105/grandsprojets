<script setup>
/* Le nom d'Open Projets et son symbole, qui ramènent au site. Le symbole
 * garde ses couleurs sur les deux thèmes, le nom prend celle du texte. Sans
 * lien (un écran de stand qu'on ne quitte pas), la marque n'est qu'un nom. */
defineProps({ lien: { type: String, default: '/' } })

// Servi par le site (/img/), hors du build
const SYMBOLE = '/img/logo-min-new.svg'
</script>

<template>
  <component
    :is="lien ? 'a' : 'span'"
    :href="lien || undefined"
    class="inline-flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
  >
    <img :src="SYMBOLE" alt="" width="34" height="32" class="h-8 w-auto">
    <span class="text-[1.0625rem] font-semibold tracking-tight">Open Projets</span>
  </component>
</template>
