<script setup>
/* L'ouverture d'une page de l'administration : son titre, une phrase qui dit
 * à quoi elle sert, et ses actions à droite (en dessous sur téléphone). */
defineProps({
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
})
</script>

<template>
  <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0">
      <h1 class="adm-page-title text-2xl font-semibold tracking-tight">{{ titre }}</h1>
      <p v-if="texte" class="mt-1 max-w-2xl text-pretty text-sm text-muted-foreground">{{ texte }}</p>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap gap-2"><slot /></div>
  </header>
</template>
