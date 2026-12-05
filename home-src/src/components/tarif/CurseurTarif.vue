<script setup>
/* Le curseur d'un chiffrage : une piste fine, remplie jusqu'au curseur, et un
 * bouton rond assez large pour le pouce. Il parle en part du trajet (0 à 1) :
 * la page la traduit en habitants ou en montant, sur l'échelle qu'elle veut. */
defineProps({
  id: { type: String, required: true },
  libelle: { type: String, required: true },
  part: { type: Number, required: true },
  min: { type: String, required: true },
  max: { type: String, required: true },
})
defineEmits(['deplacer', 'change'])
</script>

<template>
  <div class="mt-6">
    <label :for="id" class="sr-only">{{ libelle }}</label>
    <input
      :id="id"
      type="range" min="0" max="1000" step="1"
      :value="Math.round(part * 1000)"
      class="curseur w-full"
      :style="{ '--part': `${(part * 100).toFixed(2)}%` }"
      @input="$emit('deplacer', $event.target.value / 1000)"
      @change="$emit('change')"
    />
    <div class="mt-2 flex justify-between text-[11px] text-ink-muted tabular-nums">
      <span>{{ min }}</span>
      <span>{{ max }}</span>
    </div>
  </div>
</template>

<style scoped>
.curseur {
  -webkit-appearance: none;
  appearance: none;
  height: 28px;
  background: transparent;
  cursor: pointer;
}
.curseur::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--ink) var(--part), var(--line) var(--part));
}
.curseur::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: var(--line);
}
.curseur::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--ink);
}
.curseur::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 28px;
  height: 28px;
  margin-top: -11px;
  border-radius: 999px;
  background: var(--background);
  border: 2px solid var(--ink);
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
  transition: transform 0.15s ease;
}
.curseur::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: var(--background);
  border: 2px solid var(--ink);
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
}
.curseur:active::-webkit-slider-thumb { transform: scale(1.12); }
.curseur:focus-visible { outline: 2px solid var(--ink); outline-offset: 6px; border-radius: 999px; }
</style>
