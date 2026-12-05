<script setup>
import { Tick02Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { euros, pourcent } from '@/data/tarification.mjs'

/* Un module à cocher dans un chiffrage : son icône, son nom, sa phrase et son
 * prix mensuel, barré quand la remise de plusieurs modules porte sur lui.
 * Sans prix (`prix` nul), la case `sans-prix` dit pourquoi. */
defineProps({
  module: { type: Object, required: true },
  retenu: { type: Boolean, required: true },
  prix: { type: Number, default: null },
  remise: { type: Number, default: 0 },
  tagline: { type: String, default: '' },
})
defineEmits(['basculer'])
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="retenu"
    :data-module="module.key"
    class="relative w-full h-full text-left rounded-2xl border-2 p-4 sm:p-5 transition duration-200"
    :class="retenu ? 'border-ink bg-white shadow-card' : 'border-line bg-paper hover:border-gray-300'"
    @click="$emit('basculer', module.key)"
  >
    <span class="flex items-start justify-between gap-3">
      <span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="module.tone.bg">
        <Icone :icone="module.icon" class="w-[18px] h-[18px]" :class="module.tone.text" />
      </span>
      <span
        class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
        :class="retenu ? 'border-ink bg-ink' : 'border-gray-300 bg-white'"
        aria-hidden="true"
      >
        <Icone v-if="retenu" :icone="Tick02Icon" class="w-3.5 h-3.5 text-white" />
      </span>
    </span>
    <span class="mt-4 block font-heading font-semibold text-base text-ink leading-tight">{{ module.name }}</span>
    <span class="mt-1 block text-xs text-ink-muted leading-snug">{{ tagline || module.tagline }}</span>
    <span v-if="prix != null" class="mt-4 flex flex-wrap items-baseline gap-x-1.5">
      <span class="font-heading font-semibold text-lg text-ink tabular-nums" :class="{ 'line-through text-ink-muted font-normal': remise }">
        {{ euros(prix) }}
      </span>
      <span v-if="remise" class="font-heading font-semibold text-lg tabular-nums" :class="module.tone.text">
        {{ euros(prix * (1 - remise)) }}
      </span>
      <span class="text-xs text-ink-muted">/ mois HT</span>
    </span>
    <slot v-else name="sans-prix" />
    <span
      v-if="remise"
      class="absolute -top-2.5 right-4 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
      :class="module.tone.socle"
    >
      -{{ pourcent(remise) }} sur le plus cher
    </span>
  </button>
</template>
