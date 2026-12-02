<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Button } from '@console/components/ui/button'

/* Le pied d'une liste en pages : « 21 à 40 sur 54 », page précédente, page suivante. */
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
    <p class="text-sm tabular-nums text-muted-foreground">{{ debut }} à {{ fin }} sur {{ total }}</p>
    <div class="flex items-center gap-2">
      <span class="hidden text-sm font-medium tabular-nums sm:inline">Page {{ page }} sur {{ pages }}</span>
      <Button variant="outline" size="icon-sm" :disabled="page <= 1" aria-label="Page précédente" @click="page--">
        <ChevronLeft />
      </Button>
      <Button variant="outline" size="icon-sm" :disabled="page >= pages" aria-label="Page suivante" @click="page++">
        <ChevronRight />
      </Button>
    </div>
  </nav>
</template>
