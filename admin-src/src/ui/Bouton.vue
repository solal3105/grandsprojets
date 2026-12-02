<script setup>
import { computed, inject } from 'vue'
import BoutonSite from '@/components/ui/Bouton.vue'
import { boutonVariantes } from '@/components/ui/button.js'
import { cn } from '@/lib/cn.js'
import { suivreLien } from '@console/lib/navigation.js'

/* Le bouton du site vitrine, tel quel, avec le thème sombre dont
 * l'administration a besoin, une taille compacte pour les lignes de liste,
 * et `lien` : une page de l'administration, suivie par son routeur. */
const props = defineProps({
  to: { type: [String, Object], default: null },
  lien: { type: String, default: null },
  href: { type: String, default: null },
  variante: { type: String, default: 'plein' },
  taille: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  class: { type: String, default: '' },
})
const contexte = inject('contexte', null)
const sombre = {
  plein: 'dark:bg-white dark:text-ink dark:hover:bg-white/90',
  contour: 'dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]',
  fantome: 'dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white',
  danger: 'dark:text-red-300 dark:hover:bg-red-400/10',
}
// Une action qui détruit : texte rouge sur fond neutre, jamais un aplat
const danger = 'text-primary-ink hover:bg-primary-light hover:text-primary-ink'
const compact = 'h-8 px-3.5 text-[13px]'
const tailleSite = computed(() => (props.taille === 'xs' ? 'sm' : props.taille))
const classes = computed(() => [
  sombre[props.variante] || '',
  props.variante === 'danger' ? danger : '',
  props.taille === 'xs' ? compact : '',
  props.class,
].join(' '))
const varianteSite = computed(() => (props.variante === 'danger' ? 'fantome' : props.variante))
</script>

<template>
  <a
    v-if="lien"
    :href="lien"
    :class="cn(boutonVariantes({ variante: varianteSite, taille: tailleSite }), classes)"
    @click="suivreLien($event, lien, contexte.router)"
  ><slot /></a>
  <BoutonSite v-else :to="to" :href="href" :variante="varianteSite" :taille="tailleSite" :type="type" :class="classes">
    <slot />
  </BoutonSite>
</template>
