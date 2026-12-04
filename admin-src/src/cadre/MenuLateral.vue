<script setup>
import { computed, inject, watch } from 'vue'
import { ArrowUpRight01Icon, Globe02Icon } from '@hugeicons/core-free-icons'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'
import Icone from '@/components/Icone.vue'
import { suivreLien } from '@/lib/navigation.js'
import ChoixEspace from './ChoixEspace.vue'
import MenuCompte from './MenuCompte.vue'
import { TEINTES, adresseAide, groupesVisibles, pageDe } from './sections.js'

/* Le menu latéral : la marque, l'espace, les pages, le lien vers Chantiers,
 * la carte publique et le compte. Sur ordinateur, il se replie en une
 * colonne d'icônes (bouton en tête, ou clic sur son bord) et s'en souvient ;
 * la page se pose alors plus à gauche (classe adm-menu-replie, lue par
 * admin/admin.css). Sur téléphone, le même menu s'ouvre en panneau (Sidebar le fait). */
const props = defineProps({
  section: { type: String, default: '' },
  marque: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['espace'])
// Servis par le site, hors du paquet de l'administration : le logo en couleur
// sur fond clair, le logo blanc sur fond sombre
const LOGO = '/img/logos/square_color.png'
const LOGO_SOMBRE = '/img/logos/square_white-4.png'
const { store, router } = inject('contexte')
const { setOpenMobile, state } = useSidebar()

const groupes = computed(() => groupesVisibles(store))
const active = computed(() => pageDe(props.section)?.section)
const aide = computed(() => adresseAide(props.section))
const carte = computed(() => (store.city ? `/ville/${encodeURIComponent(store.city)}/carte` : '/'))

watch(state, (s) => document.documentElement.classList.toggle('adm-menu-replie', s === 'collapsed'), { immediate: true })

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
  <Sidebar variant="inset" collapsible="icon">
    <SidebarHeader class="gap-3 p-2">
      <div class="flex items-center gap-1">
        <a href="/" class="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-1 outline-none ring-sidebar-ring focus-visible:ring-2 group-data-[collapsible=icon]:hidden" aria-label="Open Projets, retour au site">
          <img :src="LOGO" alt="" class="size-8 shrink-0 object-contain dark:hidden">
          <img :src="LOGO_SOMBRE" alt="" class="hidden size-8 shrink-0 object-contain dark:block">
          <span class="grid leading-tight">
            <span class="font-heading text-[0.95rem] font-semibold tracking-tight">Open Projets</span>
            <span class="text-xs text-sidebar-foreground/60">Administration</span>
          </span>
        </a>
        <SidebarTrigger class="hidden size-8 shrink-0 text-sidebar-foreground/70 hover:text-sidebar-foreground md:inline-flex" />
      </div>
      <ChoixEspace :nom="marque.nom" :logo="marque.logo" :sombre="marque.sombre" :couleur="marque.couleur" @change="changerEspace" />
    </SidebarHeader>

    <SidebarContent>
      <nav aria-label="Pages de l'administration">
        <SidebarGroup v-for="g in groupes" :key="g.titre">
          <SidebarGroupLabel>{{ g.titre }}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu class="gap-0.5">
              <SidebarMenuItem v-for="p in g.pages" :key="p.section || p.lien">
                <SidebarMenuButton
                  v-if="p.lien"
                  as="a"
                  :href="p.lien"
                  target="_blank"
                  rel="noopener"
                  :data-lien="p.module"
                  :tooltip="`${p.libelle}, dans un nouvel onglet`"
                  class="h-10 gap-3 pl-1.5 group-data-[collapsible=icon]:p-0.5!"
                  @click="setOpenMobile(false)"
                >
                  <span :class="['flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4', TEINTES[p.module]]">
                    <Icone :icone="p.icone" />
                  </span>
                  <span class="flex-1">{{ p.libelle }}</span>
                  <Icone :icone="ArrowUpRight01Icon" class="text-sidebar-foreground/50" />
                </SidebarMenuButton>
                <SidebarMenuButton
                  v-else
                  as="a"
                  :href="`/admin/${p.section}/`"
                  :is-active="active === p.section"
                  :aria-current="active === p.section ? 'page' : undefined"
                  :data-section="p.section"
                  :tooltip="p.libelle"
                  class="h-10 gap-3 pl-1.5 group-data-[collapsible=icon]:p-0.5!"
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

    <SidebarFooter class="gap-2 p-2">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton as="a" :href="carte" target="_blank" rel="noopener" tooltip="Voir la carte publique" class="h-10 gap-3 pl-3">
            <Icone :icone="Globe02Icon" />
            <span class="flex-1">Voir la carte publique</span>
            <Icone :icone="ArrowUpRight01Icon" class="text-sidebar-foreground/50" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <MenuCompte :aide="aide" />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
