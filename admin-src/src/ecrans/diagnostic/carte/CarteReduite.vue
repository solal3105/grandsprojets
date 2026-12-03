<script setup>
import { ref } from 'vue'
import { useElementVisibility } from '@vueuse/core'
import CarteDiagnostic from './CarteDiagnostic.vue'

/* Sur téléphone, la carte d'une réponse dans le fil : petite, sans outils, et
 * qui s'agrandit au toucher. Elle n'est montée que près de l'écran, pour que
 * le téléphone ne tienne pas une carte par réponse en même temps. */
defineProps({
  echange: { type: Object, default: null },
  trace: { type: String, default: null },
})
const emit = defineEmits(['agrandir'])

const cadre = ref(null)
const visible = useElementVisibility(cadre, { rootMargin: '200px 0px' })
</script>

<template>
  <div ref="cadre" class="relative h-56 shrink-0 overflow-hidden rounded-3xl bg-muted ring-1 ring-foreground/8" data-carte-reduite>
    <CarteDiagnostic v-if="visible" compacte :echange="echange" :trace="trace" @agrandir="emit('agrandir')" />
  </div>
</template>
