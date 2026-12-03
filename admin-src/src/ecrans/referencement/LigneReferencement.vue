<script setup>
import { computed, inject } from 'vue'
import { ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Switch } from '@/components/ui/switch'
import Icone from '@/components/Icone.vue'
import { authorLabel, displayName, fichesLabel } from '@admin/sections/referencement/model.js'

/* Un espace face aux moteurs de recherche : son nom, son code, ses fiches
 * publiques et son dernier changement, et l'interrupteur qui le propose aux
 * moteurs ou l'en retire. */
const props = defineProps({
  espace: { type: Object, required: true },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['basculer'])
const { formatDate } = inject('contexte')

const e = computed(() => props.espace)
const propose = computed(() => e.value.indexable !== false)
const nom = computed(() => displayName(e.value))
const details = computed(() => [
  fichesLabel(e.value.fiches_publiques).toLowerCase(),
  e.value.last_changed_at && `${propose.value ? 'proposé' : 'retiré'} le ${formatDate(e.value.last_changed_at)} ${authorLabel(e.value.last_changed_by_email)}`,
].filter(Boolean).join(' · '))
</script>

<template>
  <Item role="listitem" :data-ville="e.ville" :data-indexable="propose ? 'true' : 'false'" class="transition-colors hover:bg-muted/40">
    <ItemMedia>
      <span :class="['flex size-10 shrink-0 items-center justify-center rounded-2xl [&_svg]:size-5', propose ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground']" aria-hidden="true">
        <Icone :icone="propose ? ViewIcon : ViewOffSlashIcon" />
      </span>
    </ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle class="font-sans"><span class="line-clamp-2">{{ nom }}</span></ItemTitle>
      <ItemDescription class="line-clamp-3 text-[0.8rem]"><span class="font-mono">{{ e.ville }}</span> · {{ details }}</ItemDescription>
    </ItemContent>
    <ItemActions class="shrink-0">
      <Switch
        :model-value="propose"
        :disabled="occupe"
        :aria-label="`Proposer ${nom} aux moteurs de recherche`"
        @update:model-value="emit('basculer', $event)"
      />
    </ItemActions>
  </Item>
</template>
