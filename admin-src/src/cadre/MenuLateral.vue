<script setup>
import { computed, inject } from 'vue'
import { ArrowUpRight01Icon, MapsIcon } from '@hugeicons/core-free-icons'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/components/ui/sidebar'
import Icone from '@/components/Icone.vue'
import { suivreLien } from '@/lib/navigation.js'
import ChoixEspace from './ChoixEspace.vue'
import MenuCompte from './MenuCompte.vue'
import { TEINTES, groupesVisibles, pageDe } from './sections.js'

/* Le menu latéral : la marque, l'espace, les pages, la carte publique et le
 * compte. Sur téléphone, le même menu s'ouvre en panneau (Sidebar le fait). */
const props = defineProps({
  section: { type: String, default: '' },
  marque: { type: Object, default: () => ({}) },
  // Change à chaque changement de compte ou d'espace, pour relire les droits
  version: { type: Number, default: 0 },
})
const emit = defineEmits(['espace'])
// Servis par le site, hors du paquet de l'administration : le logo en couleur
// sur fond clair, le logo blanc sur fond sombre
const LOGO = '/img/logos/square_color.png'
const LOGO_SOMBRE = '/img/logos/square_white-4.png'
const { store, router } = inject('contexte')
const { setOpenMobile } = useSidebar()

const groupes = computed(() => (props.version, groupesVisibles(store)))
const active = computed(() => pageDe(props.section)?.section)
const carte = computed(() => (store.city ? `/ville/${encodeURIComponent(store.city)}/carte` : '/'))

function ouvrir(evenement, section) {
  suivreLien(evenement, `/admin/${section}/`, router)
  setOpenMobile(false)
}
function changerEspace(code) {
  setOpenMobile(false)
  emit('espace', code)
}
</script>

<template>
  <Sidebar collapsible="offcanvas">
    <SidebarHeader class="gap-3 p-3">
      <a href="/" class="flex items-center gap-2.5 rounded-xl px-2 py-1.5 outline-none ring-sidebar-ring focus-visible:ring-2" aria-label="Open Projets, retour au site">
        <img :src="LOGO" alt="" class="size-8 shrink-0 object-contain dark:hidden">
        <img :src="LOGO_SOMBRE" alt="" class="hidden size-8 shrink-0 object-contain dark:block">
        <span class="grid leading-tight">
          <span class="font-heading text-[0.95rem] font-semibold tracking-tight">Open Projets</span>
          <span class="text-xs text-sidebar-foreground/60">Administration</span>
        </span>
      </a>
      <ChoixEspace :nom="marque.nom" :logo="marque.logo" @change="changerEspace" />
    </SidebarHeader>

    <SidebarContent>
      <nav aria-label="Pages de l'administration">
        <SidebarGroup v-for="g in groupes" :key="g.titre">
          <SidebarGroupLabel>{{ g.titre }}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu class="gap-0.5">
              <SidebarMenuItem v-for="p in g.pages" :key="p.section">
                <SidebarMenuButton
                  as="a"
                  :href="`/admin/${p.section}/`"
                  :is-active="active === p.section"
                  :aria-current="active === p.section ? 'page' : undefined"
                  :data-section="p.section"
                  class="h-10 gap-3"
                  @click="ouvrir($event, p.section)"
                >
                  <span :class="['flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4', p.module ? TEINTES[p.module] : 'bg-sidebar-accent text-sidebar-foreground/80']">
                    <Icone :icone="p.icone" />
                  </span>
                  <span>{{ p.libelle }}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </nav>
    </SidebarContent>

    <SidebarFooter class="gap-2 p-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton as="a" :href="carte" target="_blank" rel="noopener" variant="outline" class="h-10 gap-3">
            <Icone :icone="MapsIcon" />
            <span class="flex-1">Voir la carte publique</span>
            <Icone :icone="ArrowUpRight01Icon" class="text-sidebar-foreground/50" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <MenuCompte />
    </SidebarFooter>
  </Sidebar>
</template>
