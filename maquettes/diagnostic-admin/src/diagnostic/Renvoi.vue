<script setup>
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'

/* Un renvoi de la réponse : le numéro d'un objet lu par le moteur. Le survol
 * le montre sur la carte et ouvre sa fiche courte, le clic y emmène la carte. */
const props = defineProps({
  renvoi: { type: Object, required: true }, // { numero, layer, text }
})
const emit = defineEmits(['survol', 'choisir'])

const couche = String(props.renvoi.layer || '').replace(/\s*\(.*\)$/, '')
const morceaux = String(props.renvoi.text || '').split(' · ')
const intitule = morceaux[0]
const details = morceaux.slice(1).filter((x) => !/^(non|oui)$/.test(x)).join(' · ')
</script>

<template>
  <HoverCard :open-delay="250" :close-delay="80">
    <HoverCardTrigger as-child>
      <button
        type="button" class="renvoi" :aria-label="`Renvoi ${renvoi.numero} : ${intitule}`"
        @mouseenter="emit('survol', renvoi.numero)" @mouseleave="emit('survol', null)"
        @focus="emit('survol', renvoi.numero)" @blur="emit('survol', null)" @click="emit('choisir', renvoi.numero)"
      >{{ renvoi.numero }}</button>
    </HoverCardTrigger>
    <HoverCardContent class="w-72 text-sm" side="top">
      <p class="text-xs text-muted-foreground">{{ couche }}</p>
      <p class="mt-0.5 font-medium leading-snug">{{ intitule }}</p>
      <p v-if="details" class="mt-1 text-muted-foreground">{{ details }}</p>
    </HoverCardContent>
  </HoverCard>
</template>

<style scoped>
.renvoi {
  display: inline-grid; place-items: center; min-width: 1.25rem; height: 1.25rem; margin-left: 0.25rem; padding: 0 0.3rem;
  border-radius: 999px; background: var(--muted); color: color-mix(in oklch, var(--foreground) 78%, transparent); font-size: 11px; font-weight: 600; line-height: 1;
  font-variant-numeric: tabular-nums; vertical-align: 0.1em; cursor: pointer; transition: background-color .15s, color .15s;
}
.renvoi:hover, .renvoi:focus-visible { background: var(--primary); color: var(--primary-foreground); outline: none; }
</style>
