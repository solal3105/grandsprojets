<script setup>
/* Les onglets d'une section (Projets, Catégories) : une barre soulignée, plus
 * discrète que les filtres en pilule qui vivent dessous. */
const valeur = defineModel({ type: String, required: true })
defineProps({
  options: { type: Array, required: true },
  etiquette: { type: String, required: true },
})
</script>

<template>
  <nav :aria-label="etiquette" class="flex gap-6 border-b border-line dark:border-white/10">
    <button
      v-for="o in options"
      :key="o.valeur"
      type="button"
      v-bind="o.attrs"
      :aria-current="valeur === o.valeur ? 'page' : undefined"
      :class="['-mb-px inline-flex h-11 items-center gap-2 border-b-2 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30',
               valeur === o.valeur ? 'border-ink text-ink dark:border-white dark:text-white' : 'border-transparent text-ink-muted hover:text-ink dark:text-white/60 dark:hover:text-white']"
      @click="valeur = o.valeur"
    >
      <component :is="o.icone" v-if="o.icone" class="h-4 w-4" aria-hidden="true" />
      {{ o.libelle }}
    </button>
  </nav>
</template>
