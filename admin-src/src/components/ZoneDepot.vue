<script setup>
import { ref } from 'vue'
import Icone from './Icone.vue'

/* Une zone où déposer un fichier, ou qu'on clique pour le choisir : une icône,
 * ce qu'on attend, et ce que deviendra le fichier. Elle rend le fichier
 * déposé, ou tous ceux du dépôt (`multiple`) ; le clic est laissé à l'écran,
 * qui tient son propre champ de fichier. */
const props = defineProps({
  icone: { type: [Array, Object], required: true },
  titre: { type: String, required: true },
  texte: { type: String, default: '' },
  multiple: { type: Boolean, default: false },
})
const emit = defineEmits(['choisir', 'deposer'])
const survol = ref(false)

function deposer(e) {
  survol.value = false
  const fichiers = [...(e.dataTransfer?.files || [])]
  if (fichiers.length) emit('deposer', props.multiple ? fichiers : fichiers[0])
}
</script>

<template>
  <button
    type="button"
    :class="['flex w-full flex-col items-center justify-center gap-1.5 rounded-3xl border-2 border-dashed px-6 py-9 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
             survol ? 'border-primary/60 bg-primary/5' : 'border-border hover:border-foreground/20 hover:bg-muted/50']"
    @click="emit('choisir')"
    @dragover.prevent="survol = true"
    @dragleave="survol = false"
    @drop.prevent="deposer"
  >
    <span class="mb-1.5 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground [&_svg]:size-5"><Icone :icone="icone" /></span>
    <span class="text-sm font-medium">{{ titre }}</span>
    <span v-if="texte" class="max-w-md text-xs text-pretty text-muted-foreground">{{ texte }}</span>
  </button>
</template>
