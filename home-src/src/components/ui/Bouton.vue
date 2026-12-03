<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import { boutonVariantes } from './button.js'
import { cn } from '@/lib/cn.js'

/* `to` : lien interne ; `href` : sortie du site, ouverte dans un nouvel
 * onglet et signalée par une flèche oblique (sauf un courriel ou un appel,
 * qui ouvrent la messagerie ou le téléphone) ; sinon un vrai bouton. */
const props = defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  variante: { type: String, default: 'plein' },
  taille: { type: String, default: 'md' },
  fleche: { type: Boolean, default: false },
  class: { type: String, default: '' },
  type: { type: String, default: 'button' },
})

const balise = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'))
const sortie = computed(() => Boolean(props.href) && !/^(mailto|tel):/.test(props.href))
const attributs = computed(() => {
  if (props.to) return { to: props.to }
  if (sortie.value) return { href: props.href, target: '_blank', rel: 'noopener' }
  if (props.href) return { href: props.href }
  return { type: props.type }
})
</script>

<template>
  <component :is="balise" v-bind="attributs" :class="cn(boutonVariantes({ variante, taille }), props.class)">
    <slot />
    <ArrowUpRight v-if="sortie" class="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover/btn:-translate-y-px group-hover/btn:translate-x-px" />
    <ArrowRight v-else-if="fleche" class="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
  </component>
</template>
