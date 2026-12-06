<script setup>
import { computed, inject } from 'vue'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { nombre } from '@/lib/nombres.js'

/* Un renvoi de la réponse : le repère d'un objet que l'assistant a lu (un
 * numéro, ou une lettre quand la réponse classe des lieux), à la couleur que
 * l'objet prend sur la carte. Le survol le marque sur la carte et ouvre sa
 * fiche courte, le clic y emmène la carte. */
const props = defineProps({
  renvoi: { type: Object, required: true }, // { ref, numero, repere, objet }
  couleur: { type: String, required: true },
  echange: { type: Object, required: true },
})
const { survoler, choisir } = inject('renvois')

const o = computed(() => props.renvoi.objet)
const couche = computed(() => String(o.value?.layer || '').replace(/\s*\([^)]*\)$/, ''))
const intitule = computed(() => {
  if (!o.value) return ''
  if (o.value.group) return String(o.value.label || '').split(' · ').slice(1).join(' · ') || o.value.label || couche.value
  return String(o.value.text || '').split(' · ')[0]
})
const details = computed(() => {
  if (!o.value) return ''
  if (o.value.group) return `${nombre(o.value.count ?? (o.value.members || []).length)} objets, cerclés sur la carte`
  return String(o.value.text || '').split(' · ').slice(1).filter((x) => !/^(non|oui)$/.test(x)).join(' · ')
})
</script>

<template>
  <HoverCard :open-delay="250" :close-delay="80">
    <HoverCardTrigger as-child>
      <button
        type="button" class="renvoi" :style="{ '--teinte': couleur }" :data-renvoi="renvoi.ref"
        :aria-label="`Renvoi ${renvoi.repere}${intitule ? ` : ${intitule}` : ''}, le voir sur la carte`"
        @mouseenter="survoler(renvoi.ref)" @mouseleave="survoler(null)" @focus="survoler(renvoi.ref)" @blur="survoler(null)"
        @click="choisir(echange, renvoi.ref)"
      >{{ renvoi.repere }}</button>
    </HoverCardTrigger>
    <HoverCardContent v-if="o" class="w-72" side="top">
      <p class="text-xs text-muted-foreground">{{ couche }}</p>
      <p class="mt-0.5 leading-snug font-medium">{{ intitule }}</p>
      <p v-if="details" class="mt-1 text-muted-foreground">{{ details }}</p>
    </HoverCardContent>
  </HoverCard>
</template>

<style scoped>
.renvoi {
  display: inline-grid; place-items: center; min-width: 1.25rem; height: 1.25rem; margin-left: 0.25rem; padding: 0 0.3rem;
  border-radius: 999px; background: var(--teinte); color: #fff; font-size: 11px; font-weight: 600; line-height: 1;
  font-variant-numeric: tabular-nums; vertical-align: 0.1em; cursor: pointer;
  box-shadow: 0 0 0 1.5px var(--background); transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}
.renvoi:hover, .renvoi:focus-visible { transform: scale(1.15); outline: none; box-shadow: 0 0 0 1.5px var(--background), 0 0 0 3px var(--teinte); }
</style>
