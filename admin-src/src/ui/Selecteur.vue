<script setup>
import { ChevronDown } from 'lucide-vue-next'

/* Une liste déroulante native, à l'allure des pilules de l'administration :
 * le clavier, le téléphone et les lecteurs d'écran la connaissent déjà. */
const valeur = defineModel({ type: String, default: '' })
defineProps({
  etiquette: { type: String, required: true },
  id: { type: String, default: undefined },
})
</script>

<template>
  <label class="relative block">
    <span class="sr-only">{{ etiquette }}</span>
    <select
      :id="id"
      v-model="valeur"
      class="h-10 w-full cursor-pointer appearance-none rounded-full border border-black/10 bg-white pl-4 pr-9 text-[14px] text-ink shadow-pill outline-none transition-[border-color,box-shadow] duration-200 focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-nuit-carte dark:text-white dark:shadow-none dark:focus:border-white/40 dark:focus:ring-white/10"
    >
      <slot />
    </select>
    <ChevronDown class="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60" aria-hidden="true" />
  </label>
</template>
