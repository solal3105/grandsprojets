<script setup>
import { boutonVariantes } from './bouton.js'
import { cn } from '@/lib/cn.js'

const props = defineProps({
  variante: { type: String, default: 'plein' },
  taille: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  class: { type: String, default: '' },
})
</script>

<template>
  <button :type="type" :class="cn(boutonVariantes({ variante, taille }), props.class)">
    <slot />
  </button>
</template>
