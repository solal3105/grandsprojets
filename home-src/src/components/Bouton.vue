<script setup>
import Icone from '@/components/Icone.vue'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils.js'

/* Le bouton du site : celui de shadcn-vue (charte de la gamme : à l'encre,
 * en pilule), à la taille d'une page de présentation, plus deux usages
 * propres au site, sur un fond d'encre (`clair`, `sombre`), et `danger` pour
 * un geste qui efface. `icone` est un bouton rond qui ne montre que son icône
 * (son nom va dans `aria-label` ou un texte `sr-only`).
 * `to` : lien interne ; `href` : sortie du site, ouverte dans un nouvel
 * onglet et signalée par une flèche oblique (sauf un courriel ou un appel,
 * qui ouvrent la messagerie ou le téléphone, et `surPlace` : une page de
 * notre site hors de ce routeur, comme l'essai du Diagnostic, ou un écran de
 * stand, qui ne s'ouvre jamais dans un autre onglet) ; sinon un vrai bouton. */
const props = defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  variante: { type: String, default: 'plein' },
  taille: { type: String, default: 'md' },
  fleche: { type: Boolean, default: false },
  surPlace: { type: Boolean, default: false },
  class: { type: String, default: '' },
  type: { type: String, default: 'button' },
})

const VARIANTES = {
  plein: { variant: 'default' },
  contour: { variant: 'outline' },
  fantome: { variant: 'ghost', classe: 'text-ink/70 hover:text-ink' },
  clair: { variant: 'default', classe: 'bg-white text-ink hover:bg-white/90' },
  sombre: { variant: 'outline', classe: 'border-white/15 bg-white/4 text-white hover:bg-white/8 hover:text-white' },
  lien: { variant: 'link', classe: 'min-h-0 px-0 py-0 text-ink underline decoration-ink/25 hover:decoration-ink' },
  danger: { variant: 'destructive' },
}
/* Une hauteur minimale plutôt qu'une hauteur fixe : un libellé long revient à
 * la ligne sur un téléphone au lieu de sortir du bouton (shadcn les garde sur
 * une ligne). Sur une ligne, la hauteur reste celle de la taille. */
const TAILLES = {
  xs: 'h-auto min-h-8 gap-1.5 px-3 py-1 text-mention',
  sm: 'h-auto min-h-9 gap-2 px-4 py-1.5 text-legende',
  md: 'h-auto min-h-11 gap-2 px-5 py-2 text-petit',
  lg: 'h-auto min-h-12 gap-2 px-6 py-2.5 text-corps',
  icone: 'size-11 min-h-0 gap-0 p-0 [&_svg:not([class*=size-])]:size-5',
}

const balise = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'))
const sortie = computed(() => Boolean(props.href) && !props.surPlace && !/^(mailto|tel):/.test(props.href))
const attributs = computed(() => {
  if (props.to) return { to: props.to }
  if (sortie.value) return { href: props.href, target: '_blank', rel: 'noopener' }
  if (props.href) return { href: props.href }
  return { type: props.type }
})
const style = computed(() => VARIANTES[props.variante])
</script>

<template>
  <Button :as="balise" v-bind="attributs" :variant="style.variant" :class="cn('whitespace-normal text-balance text-center', TAILLES[taille], style.classe, props.class)">
    <slot />
    <Icone v-if="sortie" :icone="ArrowUpRight01Icon" class="size-3.5 opacity-60 transition-transform duration-200 group-hover/button:-translate-y-px group-hover/button:translate-x-px" />
    <Icone v-else-if="fleche" :icone="ArrowRight02Icon" class="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5" />
  </Button>
</template>
