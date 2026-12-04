<script setup>
import {
  AiBrain01Icon, Briefcase01Icon, Building03Icon, CheckmarkBadge01Icon, File01Icon, Image01Icon,
  Location01Icon, News01Icon, QuillWrite01Icon, QuoteDownIcon, RefreshIcon, Rocket01Icon,
} from '@hugeicons/core-free-icons'
import { ref, watch } from 'vue'
import Icone from '@/components/Icone.vue'

/* L'icône d'une ligne du récit (ce que la machine fait), ou l'image qui la
 * remplace quand on l'a : le logo de la mairie. */
const props = defineProps({
  nom: { type: String, required: true },
  image: { type: String, default: '' },
})

const ICONES = {
  mairie: Building03Icon,
  document: File01Icon,
  presse: News01Icon,
  marche: Briefcase01Icon,
  analyse: AiBrain01Icon,
  verification: CheckmarkBadge01Icon,
  localisation: Location01Icon,
  photo: Image01Icon,
  redaction: QuillWrite01Icon,
  espace: Rocket01Icon,
  citation: QuoteDownIcon,
  reprise: RefreshIcon,
}

const imageEchouee = ref(false)
watch(() => props.image, () => { imageEchouee.value = false })
</script>

<template>
  <img v-if="image && !imageEchouee" :src="image" alt="" class="size-full object-contain" @error="imageEchouee = true">
  <Icone v-else :icone="ICONES[nom] || File01Icon" class="size-full" />
</template>
