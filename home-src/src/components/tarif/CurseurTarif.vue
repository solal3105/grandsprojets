<script setup>
import { computed } from 'vue'
import { Slider } from '@/components/ui/slider'

/* Le curseur d'un chiffrage : celui de shadcn-vue, commun à la gamme. Il parle
 * en part du trajet (0 à 1) : la page la traduit en habitants ou en montant,
 * sur l'échelle qu'elle veut. Toute la hauteur de la ligne répond au doigt. */
const props = defineProps({
  id: { type: String, required: true },
  libelle: { type: String, required: true },
  part: { type: Number, required: true },
  min: { type: String, required: true },
  max: { type: String, required: true },
})
const emit = defineEmits(['deplacer', 'change'])
const valeur = computed(() => [Math.round(props.part * 1000)])
</script>

<template>
  <div class="mt-6">
    <Slider
      :id="id"
      :model-value="valeur"
      :min="0" :max="1000" :step="1"
      :aria-label="libelle"
      class="cursor-pointer py-3"
      @update:model-value="(v) => emit('deplacer', v[0] / 1000)"
      @value-commit="emit('change')"
    />
    <div class="mt-1 flex justify-between text-micro text-ink-muted tabular-nums">
      <span>{{ min }}</span>
      <span>{{ max }}</span>
    </div>
  </div>
</template>
