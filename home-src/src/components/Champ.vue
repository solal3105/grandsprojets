<script setup>
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils.js'

/* Le champ du site : celui de shadcn-vue (charte de la gamme : fond gris,
 * en pilule), à la hauteur des boutons d'une page de présentation (Bouton,
 * taille md) et au texte courant du site. `lignes` en fait une zone de texte.
 * Posé dans un bloc `dark`, il prend les couleurs sombres de la charte. Les
 * autres attributs (id, type, placeholder, required…) vont au champ. */
defineOptions({ inheritAttrs: false })
const valeur = defineModel({ type: [String, Number], default: '' })
const props = defineProps({
  lignes: { type: Number, default: 0 },
  class: { type: String, default: '' },
})
</script>

<template>
  <Textarea
    v-if="lignes"
    v-model="valeur"
    :rows="lignes"
    v-bind="$attrs"
    :class="cn('field-sizing-fixed min-h-0 px-4 py-3 text-corps leading-6 md:text-corps', props.class)"
  />
  <Input v-else v-model="valeur" v-bind="$attrs" :class="cn('h-11 px-4 text-corps md:text-corps', props.class)" />
</template>
