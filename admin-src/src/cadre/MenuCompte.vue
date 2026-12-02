<script setup>
import { computed, inject } from 'vue'
import { ChevronsUpDown, LogOut, Moon, Sun } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@console/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@console/components/ui/dropdown-menu'
import { initiales } from '@console/lib/texte.js'
import { useTheme } from '@console/lib/theme.js'
import { boutonMenu } from './bouton-menu.js'
import { libelleRole } from './sections.js'

/* Le compte connecté, en pied du menu : son adresse, son rôle, et ce qu'on fait
 * de sa session (thème de l'écran, déconnexion). */
const { store, compte } = inject('contexte')
const theme = useTheme()

const email = computed(() => store.user?.email || '')
const role = computed(() => libelleRole(store))
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger :class="boutonMenu({ taille: 'lg' })" aria-label="Mon compte">
      <Avatar class="size-8 rounded-lg">
        <AvatarFallback class="rounded-lg">{{ initiales(email) }}</AvatarFallback>
      </Avatar>
      <div class="grid min-w-0 flex-1 text-left leading-tight">
        <span class="truncate font-medium">{{ email }}</span>
        <span class="truncate text-xs text-sidebar-foreground/70">{{ role }}</span>
      </div>
      <ChevronsUpDown class="ml-auto" />
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="start" :side-offset="6" class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg">
      <DropdownMenuLabel class="font-normal">
        <span class="block truncate text-sm font-medium">{{ email }}</span>
        <span class="block text-xs text-muted-foreground">{{ role }}</span>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem @select="compte.basculerTheme()">
        <Sun v-if="theme === 'dark'" />
        <Moon v-else />
        {{ theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre' }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem @select="compte.deconnecter()">
        <LogOut />
        Se déconnecter
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
