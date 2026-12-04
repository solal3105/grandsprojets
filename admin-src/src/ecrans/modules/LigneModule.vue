<script setup>
import { computed } from 'vue'
import { ArrowDown01Icon, ArrowUp01Icon, Delete02Icon, Edit02Icon, MoreHorizontalIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Switch } from '@/components/ui/switch'
import Icone from '@/components/Icone.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { TEINTES } from '@/cadre/sections.js'
import { reserveAdministration } from './modeles.js'

/* Un module de l'espace, tel que la carte publique ou l'administration le
 * propose : son icône, son nom, ce qu'il apporte. L'interrupteur l'allume ou l'éteint ; le menu le
 * règle, change sa place parmi les modules ou le supprime. */
const props = defineProps({
  module: { type: Object, required: true },
  description: { type: String, default: '' },
  premier: { type: Boolean, default: false },
  dernier: { type: Boolean, default: false },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['allumer', 'regler', 'monter', 'descendre', 'supprimer'])

const m = computed(() => props.module)
const nom = computed(() => m.value.label || m.value.module_key)
const administration = computed(() => reserveAdministration(m.value.module_key))
</script>

<template>
  <Item role="listitem" :data-key="m.module_key" class="transition-colors hover:bg-muted/40">
    <ItemMedia>
      <TuileIcone :icone="m.icon_class" repli="fa-solid fa-layer-group" :class="[TEINTES[m.module_key], !m.enabled && 'opacity-50 grayscale']" />
    </ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle :class="['font-sans', !m.enabled && 'text-muted-foreground']">{{ nom }}</ItemTitle>
      <ItemDescription class="line-clamp-3 text-[0.8rem] text-pretty">{{ m.enabled ? description : administration ? 'Éteint : les administrateurs de l\'espace n\'y ont pas accès.' : 'Éteint : la carte publique ne le propose pas.' }}</ItemDescription>
    </ItemContent>
    <ItemActions class="shrink-0 gap-3">
      <Switch
        :id="`mod-toggle-${m.module_key}`"
        :model-value="m.enabled"
        :disabled="occupe"
        :aria-label="administration ? `Ouvrir ${nom} aux administrateurs de l'espace` : `Proposer ${nom} sur la carte publique`"
        @update:model-value="emit('allumer', $event)"
      />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :disabled="occupe" :aria-label="`Actions du module ${nom}`">
            <Icone :icone="MoreHorizontalIcon" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-56">
          <DropdownMenuItem @select="emit('regler')"><Icone :icone="Edit02Icon" /> Modifier le nom et l'icône</DropdownMenuItem>
          <DropdownMenuItem :disabled="premier" @select="emit('monter')"><Icone :icone="ArrowUp01Icon" /> Monter d'un rang</DropdownMenuItem>
          <DropdownMenuItem :disabled="dernier" @select="emit('descendre')"><Icone :icone="ArrowDown01Icon" /> Descendre d'un rang</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" @select="emit('supprimer')"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ItemActions>
  </Item>
</template>
