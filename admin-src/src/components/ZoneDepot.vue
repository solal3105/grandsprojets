<script setup>
import { ref } from 'vue'

/* Une zone où déposer un fichier, ou qu'on clique pour le choisir : une icône,
 * ce qu'on attend, et ce que deviendra le fichier. Elle rend le fichier
 * déposé ; le clic est laissé à l'écran, qui tient son propre champ de fichier. */
defineProps({
  icone: { type: [Object, Function], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
})
const emit = defineEmits(['choisir', 'deposer'])
const survol = ref(false)

function deposer(e) {
  survol.value = false
  const f = e.dataTransfer?.files?.[0]
  if (f) emit('deposer', f)
}
</script>

<template>
  <button
    type="button"
    :class="['flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
             survol ? 'border-foreground/50 bg-muted' : 'border-input hover:bg-muted/50']"
    @click="emit('choisir')"
    @dragover.prevent="survol = true"
    @dragleave="survol = false"
    @drop.prevent="deposer"
  >
    <component :is="icone" class="mb-1 size-5 text-muted-foreground" aria-hidden="true" />
    <span class="text-sm font-medium">{{ titre }}</span>
    <span v-if="texte" class="max-w-md text-pretty text-[0.8rem] text-muted-foreground">{{ texte }}</span>
  </button>
</template>
