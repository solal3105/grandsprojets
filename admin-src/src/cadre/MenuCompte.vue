<script setup>
import { computed, inject } from 'vue'
import { HelpCircleIcon, Logout03Icon, Moon02Icon, Sun03Icon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import Icone from '@/components/Icone.vue'
import { initiales } from '@/lib/texte.js'
import { useTheme } from '@/lib/theme.js'
import { libelleRole } from './sections.js'

/* Le compte connecté, en pied du menu : son adresse, son rôle, et ce qu'on fait
 * de sa session (thème de l'écran, aide de la page ouverte, déconnexion). */
defineProps({
  // La rubrique du centre d'aide qui décrit la page ouverte
  aide: { type: String, required: true },
})
const { store, compte } = inject('contexte')
const { isMobile } = useSidebar()
const theme = useTheme()

const email = computed(() => store.user?.email || '')
const role = computed(() => libelleRole(store))
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton size="lg" class="h-14 gap-3 px-2.5 data-[state=open]:bg-sidebar-accent" aria-label="Mon compte">
            <Avatar class="size-9 rounded-xl group-data-[collapsible=icon]:size-8">
              <AvatarFallback class="rounded-xl text-xs">{{ initiales(email) }}</AvatarFallback>
            </Avatar>
            <span class="grid min-w-0 flex-1 leading-tight">
              <span class="truncate font-medium">{{ email }}</span>
              <span class="truncate text-xs text-sidebar-foreground/60">{{ role }}</span>
            </span>
            <Icone :icone="UnfoldMoreIcon" class="ml-auto text-sidebar-foreground/60" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent :side="isMobile ? 'top' : 'right'" align="end" :side-offset="8" class="w-64">
          <DropdownMenuLabel class="flex items-center gap-3 py-2">
            <Avatar class="size-9 rounded-xl">
              <AvatarFallback class="rounded-xl text-xs">{{ initiales(email) }}</AvatarFallback>
            </Avatar>
            <span class="grid min-w-0 leading-tight">
              <span class="truncate text-sm font-medium text-foreground">{{ email }}</span>
              <span class="truncate text-xs">{{ role }}</span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="compte.basculerTheme()">
            <Icone :icone="theme === 'dark' ? Sun03Icon : Moon02Icon" />
            {{ theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre' }}
          </DropdownMenuItem>
          <DropdownMenuItem as="a" :href="aide" target="_blank" rel="noopener">
            <Icone :icone="HelpCircleIcon" />
            Aide sur cette page
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="compte.deconnecter()">
            <Icone :icone="Logout03Icon" />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
