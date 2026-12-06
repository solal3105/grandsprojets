<script setup>
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Motion } from 'motion-v'
import { computed } from 'vue'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { useEntree } from '@/composables/entree.js'
import { estLyon, origineDe, phraseDe } from '@/lib/cartes/catalogue.js'
import { deLaCommune } from '@admin/texte.js'
import Tirages from './Tirages.vue'

/* Une commune mise en scène sur le stand : sa vue du ciel derrière (posée par
 * le ciel), son nom en très grand, ce qu'on y a trouvé, et ses projets en
 * tirages photo. En paysage le texte vit à gauche et les tirages à droite ;
 * en portrait, les tirages au-dessus du texte. */
const props = defineProps({ ville: { type: Object, required: true } })
const emit = defineEmits(['ouvrir'])
const entree = useEntree({ pas: 0.09, depart: 0.1 })

const nom = computed(() => props.ville.nom)
/* La taille du nom se règle sur lui-même : son plus long mot tient sur une
 * ligne, le nom entier en deux lignes au plus (0,6 em par caractère est la
 * largeur prudente de la fonte), jamais plus haut que l'écran ne le permet */
const mesures = computed(() => ({
  '--n': Math.max(5, nom.value.length),
  '--mot': Math.max(5, ...nom.value.split(/[\s-]+/).map((m) => m.length + 1)),
}))
const lieu = computed(() => [props.ville.departement, props.ville.region].filter(Boolean).join(', '))
const avecTirages = computed(() => props.ville.fiches.some((f) => f.image))
</script>

<template>
  <div class="grid h-full w-full grid-rows-[minmax(0,1fr)_auto] items-center gap-[3vh] landscape:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] landscape:grid-rows-1 landscape:gap-[5vw]">
    <div class="scene-texte order-2 self-end landscape:order-1 landscape:self-center">
      <Motion as="p" v-bind="entree(0)" class="text-[clamp(0.9375rem,1.2vw,1.375rem)] font-medium text-foreground/75 bas:truncate">
        {{ origineDe(ville) }}<template v-if="lieu"> · {{ lieu }}</template>
      </Motion>
      <Motion as="h2" v-bind="entree(1)" class="nom mt-[1.4vh] flex items-center gap-[0.22em] font-semibold" :style="mesures">
        <span v-if="ville.logo" class="flex size-[0.86em] shrink-0 items-center justify-center rounded-[0.2em] bg-white p-[0.09em] shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)]">
          <img :src="ville.logo" alt="" class="size-full object-contain">
        </span>
        <span class="min-w-0 [overflow-wrap:anywhere]">{{ nom }}</span>
      </Motion>
      <Motion as="p" v-bind="entree(2)" class="mt-[2.2vh] max-w-[46ch] text-[clamp(1.0625rem,1.5vw,1.8rem)] leading-snug text-pretty text-foreground/85">
        {{ phraseDe(ville) }}
      </Motion>
      <Motion as="div" v-bind="entree(3, { flou: false })" class="mt-[3.2vh]">
        <Button size="lg" class="h-[clamp(3.25rem,6.4vh,4.5rem)] rounded-full bas:h-12 px-[clamp(1.5rem,2vw,2.25rem)] text-[clamp(1.0625rem,1.35vw,1.5rem)] font-semibold" :aria-label="`Ouvrir la carte ${estLyon(ville) ? `de la ${nom}` : deLaCommune(nom).join('')}`" @click="emit('ouvrir')">
          <!-- Le nom est juste au-dessus, en très grand : le bouton n'a pas à le répéter -->
          Ouvrir la carte
          <Icone :icone="ArrowRight01Icon" class="size-[1.2em]" />
        </Button>
      </Motion>
    </div>
    <!-- Les tirages prennent la place qui reste, sans jamais en déborder -->
    <div v-if="avecTirages" class="place-tirages order-1 h-full min-h-0 w-full p-[2vh] landscape:order-2">
      <Tirages :ville="ville" @ouvrir="emit('ouvrir')" />
    </div>
  </div>
</template>

<style scoped>
.scene-texte { container-type: inline-size; }
.place-tirages {
  container-type: size;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nom {
  line-height: 0.98;
  letter-spacing: -0.035em;
  text-wrap: balance;
  font-size: clamp(2.75rem, min(10vh, 100cqi / var(--mot) / 0.6, max(100cqi / var(--n) / 0.6, min(200cqi / var(--n) / 0.6, 6.5vh))), 10rem);
}
.op-racine.dark .nom { text-shadow: 0 2px 30px rgb(0 0 0 / 0.45); }
@media (orientation: landscape) and (max-height: 600px) {
  .nom { font-size: clamp(2rem, min(8vh, 100cqi / var(--mot) / 0.6, max(100cqi / var(--n) / 0.6, min(200cqi / var(--n) / 0.6, 5.5vh))), 10rem); }
}
@media (orientation: portrait) {
  .nom { font-size: clamp(2.75rem, min(6.4vh, 100cqi / var(--mot) / 0.6, max(100cqi / var(--n) / 0.6, min(200cqi / var(--n) / 0.6, 4.2vh))), 8rem); }
}
</style>
