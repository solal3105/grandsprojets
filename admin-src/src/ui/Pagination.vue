<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { boutonIcone } from './classes.js'

// « 21-40 sur 54 », page précédente, page suivante.
const page = defineModel({ type: Number, required: true })
const props = defineProps({
  total: { type: Number, required: true },
  parPage: { type: Number, required: true },
})
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.parPage)))
const debut = computed(() => Math.min((page.value - 1) * props.parPage + 1, props.total))
const fin = computed(() => Math.min(page.value * props.parPage, props.total))
</script>

<template>
  <nav v-if="pages > 1" class="flex items-center justify-between gap-4" aria-label="Pages de la liste">
    <p class="text-[13px] tabular-nums text-ink-muted dark:text-white/60">{{ debut }}-{{ fin }} sur {{ total }}</p>
    <div class="flex gap-1">
      <button type="button" :class="[boutonIcone, 'border border-black/10 dark:border-white/15']" :disabled="page <= 1" aria-label="Page précédente" @click="page--">
        <ChevronLeft class="h-4 w-4" aria-hidden="true" />
      </button>
      <button type="button" :class="[boutonIcone, 'border border-black/10 dark:border-white/15']" :disabled="page >= pages" aria-label="Page suivante" @click="page++">
        <ChevronRight class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  </nav>
</template>
