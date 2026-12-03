<script setup>
import { computed } from 'vue'
import { Delete02Icon, LinkSquare02Icon, MoreHorizontalIcon, PaintBoardIcon, UserSwitchIcon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import Icone from '@/components/Icone.vue'
import LogoEspace from '@/components/LogoEspace.vue'

/* Une ville de la plateforme : son logo, son nom, son code et le nombre de
 * ses administrateurs. On l'administre (elle devient l'espace de
 * l'administration), on règle sa structure, on ouvre sa carte publique ou
 * on la supprime. Sur téléphone, « Administrer » passe dans le menu pour
 * laisser la place au nom. */
const props = defineProps({
  ville: { type: Object, required: true },
  active: { type: Boolean, default: false },
  occupee: { type: Boolean, default: false },
})
const emit = defineEmits(['administrer', 'regler', 'supprimer'])

const v = computed(() => props.ville)
const nom = computed(() => v.value.brand_name?.trim() || v.value.ville)
const details = computed(() => {
  const n = v.value.admin_count
  if (n == null) return v.value.ville
  return `${v.value.ville} · ${n === 0 ? 'aucun administrateur' : n === 1 ? '1 administrateur' : `${n} administrateurs`}`
})
const carte = computed(() => `/ville/${encodeURIComponent(v.value.ville)}/carte`)
</script>

<template>
  <Item role="listitem" :data-ville="v.ville" class="transition-colors hover:bg-muted/40">
    <ItemMedia>
      <LogoEspace :clair="v.logo_url" :sombre="v.dark_logo_url" class="size-10 rounded-2xl [&_svg]:size-5" />
    </ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle class="font-sans"><span class="line-clamp-2">{{ nom }}</span></ItemTitle>
      <ItemDescription class="truncate text-[0.8rem]"><span class="font-mono">{{ v.ville }}</span>{{ details.slice(v.ville.length) }}</ItemDescription>
    </ItemContent>
    <ItemActions class="shrink-0 gap-2">
      <Badge v-if="active" variant="secondary">Espace actif</Badge>
      <Button v-else variant="outline" size="sm" data-action="select" :data-ville="v.ville" :disabled="occupee" class="max-sm:hidden" @click="emit('administrer')">Administrer</Button>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :disabled="occupee" :aria-label="`Actions de la ville ${nom}`">
            <Icone :icone="MoreHorizontalIcon" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-56">
          <DropdownMenuItem v-if="!active" class="sm:hidden" @select="emit('administrer')"><Icone :icone="UserSwitchIcon" /> Administrer</DropdownMenuItem>
          <DropdownMenuItem @select="emit('regler')"><Icone :icone="PaintBoardIcon" /> Régler sa structure</DropdownMenuItem>
          <DropdownMenuItem as="a" :href="carte" target="_blank" rel="noopener"><Icone :icone="LinkSquare02Icon" /> Voir sa carte publique</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" data-action="delete" :data-ville="v.ville" @select="emit('supprimer')"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ItemActions>
  </Item>
</template>
