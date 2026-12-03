<script setup>
import { computed } from 'vue'
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationNext, PaginationPrevious,
} from '@/components/ui/pagination'

/* Le pied d'une liste en pages : « 21 à 40 sur 54 », puis les pages. */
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
  <div v-if="pages > 1" class="flex flex-col items-center justify-between gap-3 sm:flex-row">
    <p class="text-sm text-muted-foreground tabular-nums">{{ debut }} à {{ fin }} sur {{ total }}</p>
    <Pagination v-slot="{ page: courante }" v-model:page="page" :total="total" :items-per-page="parPage" :sibling-count="1" class="mx-0 w-auto">
      <PaginationContent v-slot="{ items }">
        <PaginationPrevious />
        <template v-for="(item, i) in items" :key="i">
          <PaginationItem v-if="item.type === 'page'" :value="item.value" :is-active="item.value === courante">{{ item.value }}</PaginationItem>
          <PaginationEllipsis v-else :index="i" />
        </template>
        <PaginationNext />
      </PaginationContent>
    </Pagination>
  </div>
</template>
