<script setup>
import { ToggleGroupRoot, ToggleGroupItem } from 'reka-ui'

/* Un choix parmi quelques options, posé en pilule (ToggleGroup de reka-ui,
 * la base de shadcn-vue : clavier et lecteurs d'écran inclus). Chaque option
 * peut porter des attributs (`attrs`) pour les essais automatiques. Quand
 * les options sont trop nombreuses pour la largeur, `aLaLigne` les fait passer
 * à la ligne plutôt que de cacher les dernières hors de vue. */
const modele = defineModel({ type: String, required: true })
defineProps({
  options: { type: Array, required: true },
  etiquette: { type: String, required: true },
  aLaLigne: { type: Boolean, default: false },
})
function choisir(v) { if (v) modele.value = v }
</script>

<template>
  <ToggleGroupRoot
    type="single"
    :model-value="modele"
    :aria-label="etiquette"
    :class="['max-w-full gap-1 border border-black/[0.07] bg-paper p-1 dark:border-white/10 dark:bg-white/[0.04]', aLaLigne ? 'flex flex-wrap rounded-[20px]' : 'inline-flex overflow-x-auto rounded-full']"
    @update:model-value="choisir"
  >
    <ToggleGroupItem
      v-for="o in options"
      :key="o.valeur"
      :value="o.valeur"
      v-bind="o.attrs"
      type="button"
      :class="[
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 dark:focus-visible:ring-white/40',
        modele === o.valeur
          ? 'active bg-white text-ink shadow-pill dark:bg-white/[0.12] dark:text-white dark:shadow-none'
          : 'text-ink-muted hover:text-ink dark:text-white/60 dark:hover:text-white',
      ]"
    >
      <component :is="o.icone" v-if="o.icone" class="h-3.5 w-3.5" aria-hidden="true" />
      {{ o.libelle }}
      <span v-if="o.compte != null" class="tabular-nums text-ink-muted dark:text-white/60">{{ o.compte }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
