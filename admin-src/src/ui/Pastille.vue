<script setup>
import { cn } from '@/lib/cn.js'

// Une étiquette de ligne : rôle, espace, état. `ton` choisit la couleur.
const props = defineProps({
  ton: { type: String, default: 'neutre' },
  class: { type: String, default: '' },
})
const tons = {
  neutre: 'border-black/[0.08] bg-paper text-ink-soft dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70',
  encre: 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink',
  alerte: 'border-amber-ink/20 bg-amber-soft text-amber-ink dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200',
}
</script>

<template>
  <span :class="cn('inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium', tons[ton], props.class)">
    <slot />
  </span>
</template>
