<script setup>
import Icone from '@/components/Icone.vue'

/* Une étape d'un chiffrage (/tarification, /tarification/appel-offres) : sa
 * pastille (son numéro, ou une icône), son titre, la phrase qui l'explique et
 * ses réglages. `as` en fait un formulaire quand l'étape en est un. */
defineProps({
  numero: { type: Number, default: null },
  icone: { type: [Array, Object], default: null },
  titre: { type: String, required: true },
  as: { type: String, default: 'div' },
})
</script>

<template>
  <component :is="as" class="rounded-[22px] border border-line bg-white p-6 sm:p-7">
    <div class="flex items-center gap-3">
      <span class="w-8 h-8 rounded-full bg-ink text-white font-heading font-semibold text-sm flex items-center justify-center">
        <Icone v-if="icone" :icone="icone" class="w-4 h-4" />
        <template v-else>{{ numero }}</template>
      </span>
      <h2 class="font-heading font-semibold text-xl sm:text-2xl tracking-tight text-ink">{{ titre }}</h2>
    </div>
    <p v-if="$slots.texte" class="mt-3 text-sm text-ink-soft leading-relaxed"><slot name="texte" /></p>
    <slot />
  </component>
</template>
