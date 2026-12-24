<script setup>
import { Button } from '@/components/ui/button'

/* Un bouton qui attend (un envoi en cours, rien à envoyer) sans perdre le
 * focus : un bouton `disabled` le rend à la page, et le Tab suivant repart du
 * haut. Celui-ci reste où il est, se dit indisponible (`aria-disabled`), en a
 * l'air, et ignore le clic ou la touche tant que `indisponible` est vrai. */
defineOptions({ inheritAttrs: false })
const props = defineProps({ indisponible: { type: Boolean, default: false } })
const emit = defineEmits(['click'])
</script>

<template>
  <Button
    v-bind="$attrs"
    :aria-disabled="props.indisponible || undefined"
    class="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
    @click="(e) => { if (!props.indisponible) emit('click', e) }"
  >
    <slot />
  </Button>
</template>
