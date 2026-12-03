<template>
  <!-- La capture d'une fonction, qui remplit son cadre. Trois formes, que
       décrit data/modules.js : deux images du même cadrage à comparer
       (`comparaison`), une capture dense à lire à la loupe (`capture.loupe`),
       ou la capture seule. -->
  <Compare
    v-if="fonction.comparaison" :actif="actif"
    :avant="image(fonction.comparaison.avant)" :apres="image(fonction.comparaison.apres)"
  />
  <Lens v-else-if="fonction.capture.loupe">
    <img v-bind="attributs" class="absolute inset-0 h-full w-full object-cover object-top" />
  </Lens>
  <img v-else v-bind="attributs" class="absolute inset-0 h-full w-full object-cover object-top" />
</template>

<script setup>
import { computed } from 'vue'
import Compare from '@/components/inspira/Compare.vue'
import Lens from '@/components/inspira/Lens.vue'

const props = defineProps({
  fonction: { type: Object, required: true },
  // Faux tant que la capture est cachée derrière une autre
  actif: { type: Boolean, default: true },
})

const base = import.meta.env.BASE_URL
const image = (i) => ({ ...i, src: `${base}${i.src}` })
const attributs = computed(() => {
  const c = props.fonction.capture
  return { src: `${base}${c.src}`, alt: c.alt, width: c.largeur, height: c.hauteur, loading: 'lazy', decoding: 'async' }
})
</script>
