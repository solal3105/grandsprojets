<script setup>
import { computed, ref, watch } from 'vue'
import { vignette } from '@/lib/vignette.js'

/* Une photo, réduite à la taille où elle s'affiche (`format`, lib/vignette.js).
 * Si sa version réduite ne vient pas, la photo d'origine prend sa place. */
const props = defineProps({
  src: { type: String, required: true },
  format: { type: String, default: '' },
})

const origine = ref(false)
watch(() => props.src, () => { origine.value = false })
const adresse = computed(() => (origine.value ? props.src : vignette(props.src, props.format)))
</script>

<template>
  <img :src="adresse" alt="" decoding="async" @error="origine = true" />
</template>
