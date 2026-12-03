<script setup>
import { computed, inject } from 'vue'
import { BubbleChatIcon, ChartLineData01Icon, Delete02Icon, Edit02Icon, MoreHorizontalIcon, Navigation03Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Switch } from '@/components/ui/switch'
import Icone from '@/components/Icone.vue'
import { descriptionCouche, natureDeCouche } from './lib/couche.js'

/* Une donnée que la collectivité a ajoutée à l'espace : sa nature, sa
 * provenance, l'interrupteur qui la fait lire ou non par l'assistant, et le
 * menu pour la renommer, la décrire ou la retirer. */
const props = defineProps({
  couche: { type: Object, required: true },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['allumer', 'regler', 'retirer'])
const { formatDate } = inject('contexte')

const c = computed(() => props.couche)
const icone = computed(() => (c.value.popup?.source === 'waze' ? Navigation03Icon : natureDeCouche(c.value) === 'reference' ? ChartLineData01Icon : BubbleChatIcon))
</script>

<template>
  <Item role="listitem" :data-couche="c.id" class="transition-colors hover:bg-muted/40">
    <ItemMedia>
      <span :class="['flex size-10 items-center justify-center rounded-2xl bg-muted text-foreground/70 [&_svg]:size-5', c.enabled === false && 'opacity-50']" aria-hidden="true"><Icone :icone="icone" /></span>
    </ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle :class="['font-sans', c.enabled === false && 'text-muted-foreground']">{{ c.label }}</ItemTitle>
      <ItemDescription class="text-[0.8rem] text-pretty">{{ descriptionCouche(c, formatDate) }}</ItemDescription>
    </ItemContent>
    <ItemActions class="shrink-0 gap-3">
      <Switch :model-value="c.enabled !== false" :disabled="occupe" :aria-label="`Faire lire ${c.label} par l'assistant`" data-action="allumer" @update:model-value="emit('allumer', $event)" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :disabled="occupe" :aria-label="`Actions sur ${c.label}`" data-action="menu-couche"><Icone :icone="MoreHorizontalIcon" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-60">
          <DropdownMenuItem data-action="regler" @select="emit('regler')"><Icone :icone="Edit02Icon" /> Renommer et décrire</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" data-action="retirer" @select="emit('retirer')"><Icone :icone="Delete02Icon" /> Retirer de l'espace</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ItemActions>
  </Item>
</template>
