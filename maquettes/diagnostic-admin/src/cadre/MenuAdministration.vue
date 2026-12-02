<script setup>
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowUpRight01Icon, ConstructionIcon, FolderKanbanIcon, MapsIcon, MapsLocation01Icon, Megaphone01Icon, PaintBoardIcon, UnfoldMoreIcon, UserMultiple02Icon,
} from '@hugeicons/core-free-icons'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail,
} from '@/components/ui/sidebar'
import { territoire } from '@/data/territoire.js'

/* Le menu de l'administration, rangé comme celui de la nouvelle
 * administration en Vue : les modules de l'espace, puis l'espace lui-même.
 * Dans la maquette, seul le Diagnostic terrain est ouvert. */
const GROUPES = [
  {
    titre: 'Modules',
    pages: [
      { libelle: 'Contributions', icone: FolderKanbanIcon },
      { libelle: 'Signalement', icone: Megaphone01Icon },
      { libelle: 'Travaux', icone: ConstructionIcon },
      { libelle: 'Diagnostic terrain', icone: MapsLocation01Icon, actif: true },
    ],
  },
  {
    titre: 'Espace',
    pages: [
      { libelle: 'Utilisateurs', icone: UserMultiple02Icon },
      { libelle: 'Structure', icone: PaintBoardIcon },
    ],
  },
]
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" tooltip="Changer d'espace">
            <img src="@/assets/logo-op.png" alt="" class="size-8 shrink-0 rounded-lg" />
            <span class="grid flex-1 leading-tight">
              <span class="truncate text-sm font-semibold">{{ territoire.nom }}</span>
              <span class="truncate text-xs text-sidebar-foreground/70">Administration</span>
            </span>
            <HugeiconsIcon :icon="UnfoldMoreIcon" class="ml-auto text-sidebar-foreground/60" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup v-for="g in GROUPES" :key="g.titre">
        <SidebarGroupLabel>{{ g.titre }}</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem v-for="p in g.pages" :key="p.libelle">
            <SidebarMenuButton :is-active="p.actif" :tooltip="p.libelle" :aria-current="p.actif ? 'page' : undefined">
              <HugeiconsIcon :icon="p.icone" />
              <span>{{ p.libelle }}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Voir la carte publique">
            <HugeiconsIcon :icon="MapsIcon" />
            <span class="flex-1">Voir la carte publique</span>
            <HugeiconsIcon :icon="ArrowUpRight01Icon" class="text-sidebar-foreground/60" />
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" tooltip="Votre compte">
            <Avatar class="size-8 rounded-full"><AvatarFallback class="bg-sidebar-accent text-xs text-sidebar-foreground">SG</AvatarFallback></Avatar>
            <span class="grid flex-1 leading-tight">
              <span class="truncate text-sm font-medium">Solal Gendrin</span>
              <span class="truncate text-xs text-sidebar-foreground/70">Super administrateur</span>
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
