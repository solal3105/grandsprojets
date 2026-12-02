<script setup>
/* Une liste vide : ce qui se passe, puis ce qu'on peut faire. */
defineProps({
  icone: { type: [Object, Function], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
})
</script>

<template>
  <div class="adm-empty flex flex-col items-center px-6 py-14 text-center">
    <div class="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-muted dark:bg-white/[0.06] dark:text-white/60">
      <component :is="icone" class="h-5 w-5" aria-hidden="true" />
    </div>
    <p class="adm-empty__title mt-4 font-heading text-[18px] font-semibold text-ink dark:text-white">{{ titre }}</p>
    <p v-if="texte" class="mt-1 max-w-sm text-pretty text-[14px] text-ink-soft dark:text-white/60">{{ texte }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
  </div>
</template>
