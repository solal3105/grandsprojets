<script setup>
// Adapté d'Inspira UI, Number Ticker (MIT). Le nombre monte jusqu'à sa valeur
// quand il entre à l'écran, écrit à la française.
import { computed, ref, watch } from 'vue'
import { TransitionPresets, useElementVisibility, useTransition } from '@vueuse/core'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  value: { type: Number, required: true },
  decimalPlaces: { type: Number, default: 0 },
  duration: { type: Number, default: 1400 },
})

const el = ref(null)
const visible = useElementVisibility(el)
const reduit = useReducedMotion()
const cible = ref(0)
const sortie = useTransition(cible, { duration: props.duration, transition: TransitionPresets.easeOutCubic })
watch(visible, (v) => { if (v) cible.value = props.value }, { immediate: true })
const texte = computed(() => new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: props.decimalPlaces, maximumFractionDigits: props.decimalPlaces,
}).format(reduit.value ? props.value : sortie.value))
</script>

<template>
  <span ref="el" class="tabular-nums">{{ texte }}</span>
</template>
