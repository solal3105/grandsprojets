<script setup>
import { Motion } from 'motion-v'
import { NumberTicker } from '@/components/ui/number-ticker'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils.js'
import Icone from './Icone.vue'

/* Un chiffre clé en tête de page : une icône, le nombre qui défile jusqu'à sa
 * valeur, ce qu'il compte. `ton` le colore quand il appelle un geste
 * (« à valider »). Cliquable quand il mène à la liste qu'il compte. `rang`
 * décale son apparition derrière celle des précédents. */
const props = defineProps({
  icone: { type: [Array, Object], required: true },
  valeur: { type: Number, default: null },
  libelle: { type: String, required: true },
  ton: { type: String, default: 'neutre' },
  rang: { type: Number, default: 0 },
  cliquable: { type: Boolean, default: false },
  actif: { type: Boolean, default: false },
})
const emit = defineEmits(['choisir'])

const TONS = {
  neutre: { icone: 'bg-muted text-foreground', chiffre: '' },
  attention: { icone: 'bg-warning/10 text-warning', chiffre: 'text-warning' },
  succes: { icone: 'bg-success/10 text-success', chiffre: '' },
}
</script>

<template>
  <Motion
    :initial="{ opacity: 0, y: 14 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.5, delay: 0.08 + props.rang * 0.07, ease: [0.16, 1, 0.3, 1] }"
    class="min-w-0"
  >
    <component
      :is="cliquable ? 'button' : 'div'"
      :type="cliquable ? 'button' : undefined"
      :aria-pressed="cliquable ? actif : undefined"
      :class="cn(
        'flex h-full w-full flex-col items-start rounded-3xl bg-card p-4 text-left text-card-foreground shadow-sm ring-1 ring-foreground/5 sm:p-5 dark:ring-foreground/10',
        cliquable && 'cursor-pointer transition-[box-shadow,transform] outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
        actif && 'ring-2 ring-foreground/20 dark:ring-foreground/30',
      )"
      @click="cliquable && emit('choisir')"
    >
      <span :class="['flex size-9 items-center justify-center rounded-xl [&_svg]:size-[1.1rem]', TONS[ton].icone]">
        <Icone :icone="icone" />
      </span>
      <Skeleton v-if="valeur == null" class="mt-4 h-9 w-12 rounded-xl" />
      <NumberTicker v-else :value="valeur" :class="cn('mt-3 font-heading text-3xl font-semibold tracking-tight sm:mt-4 sm:text-4xl', TONS[ton].chiffre)" />
      <span class="mt-1 text-xs leading-snug text-pretty text-muted-foreground sm:text-sm">{{ libelle }}</span>
    </component>
  </Motion>
</template>
