<script setup>
/* Une liste vide : ce qui se passe, puis ce qu'on peut faire. */
defineProps({
  icone: { type: [Object, Function], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
})
</script>

<template>
  <div class="adm-empty flex flex-col items-center gap-2 px-6 py-12 text-center">
    <div class="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
      <component :is="icone" class="size-5" aria-hidden="true" />
    </div>
    <p class="adm-empty__title text-lg font-medium tracking-tight">{{ titre }}</p>
    <p v-if="texte" class="max-w-sm text-pretty text-sm text-muted-foreground">{{ texte }}</p>
    <div v-if="$slots.default" class="mt-3"><slot /></div>
  </div>
</template>
