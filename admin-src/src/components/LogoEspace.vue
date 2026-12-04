<script setup>
import { computed, ref, watch } from 'vue'
import { Building03Icon } from '@hugeicons/core-free-icons'
import { useTheme } from '@/lib/theme.js'
import { cn } from '@/lib/utils.js'
import Icone from './Icone.vue'

/* Le logo d'un espace dans une tuile : en thème sombre, celui fait pour fond
 * sombre sur une tuile sombre s'il existe, sinon celui fait pour fond clair
 * sur une tuile blanche. Sans logo lisible, une icône de bâtiment. La taille
 * et l'arrondi viennent de `class`. */
const props = defineProps({
  clair: { type: String, default: '' },
  sombre: { type: String, default: '' },
  class: { type: null, default: undefined },
})
const { theme } = useTheme()
const nuit = computed(() => theme.value === 'dark' && !!props.sombre)
const adresse = computed(() => (nuit.value ? props.sombre : props.clair))
const lisible = ref(true)
watch(adresse, () => { lisible.value = true })
</script>

<template>
  <span
    :class="cn(
      'flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-foreground/10 [&_svg]:text-muted-foreground',
      adresse && lisible ? (nuit ? 'bg-zinc-900' : 'bg-white') : 'bg-muted',
      props.class,
    )"
  >
    <img v-if="adresse && lisible" :src="adresse" alt="" class="size-full object-contain p-[12%]" @error="lisible = false">
    <Icone v-else :icone="Building03Icon" />
  </span>
</template>
