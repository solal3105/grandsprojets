<script setup>
import { Search } from 'lucide-vue-next'

// Le champ de recherche des listes : une pilule, une loupe, une étiquette lue par les lecteurs d'écran.
const modele = defineModel({ type: String, default: '' })
defineProps({
  etiquette: { type: String, required: true },
  indication: { type: String, required: true },
  id: { type: String, default: undefined },
})
</script>

<template>
  <label class="relative block sm:w-72">
    <span class="sr-only">{{ etiquette }}</span>
    <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60" aria-hidden="true" />
    <input
      :id="id"
      v-model="modele"
      type="search"
      :placeholder="indication"
      class="h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-[14px] text-ink shadow-pill outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:shadow-none dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
    >
  </label>
</template>
