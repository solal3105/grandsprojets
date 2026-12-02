<script setup>
import { inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { Menu } from 'lucide-vue-next'
import { Button } from '@console/components/ui/button'
import { Separator } from '@console/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@console/components/ui/sheet'
import Confirmation from './Confirmation.vue'
import MenuLateral from './MenuLateral.vue'
import Messages from './Messages.vue'
import { libelleSection } from './sections.js'

/* Le cadre de l'administration : le menu latéral sur ordinateur, une barre et
 * un panneau sur téléphone. Les pages, anciennes ou en Vue, s'affichent à côté.
 * Il porte aussi les messages et la fenêtre de confirmation de toutes les pages. */
const { store, api, router } = inject('contexte')

const section = ref(router.currentSection || 'contributions')
const version = ref(0)
const marque = ref({ nom: '', logo: '' })
const menuOuvert = ref(false)

async function lireMarque() {
  try {
    const b = await api.getBranding()
    const sombre = document.documentElement.getAttribute('data-theme') === 'dark'
    marque.value = { nom: b?.brand_name || '', logo: (sombre && b?.dark_logo_url) || b?.logo_url || '' }
  } catch (e) {
    console.warn('[administration] marque de l\'espace', e)
    marque.value = { nom: '', logo: '' }
  }
}

function changerEspace(code) {
  menuOuvert.value = false
  // La page se rafraîchit : l'ancienne s'estompe le temps du rechargement
  document.getElementById('adm-content')?.classList.add('adm-content--refreshing')
  store.setCity(code)
}

const suivreNavigation = (e) => { section.value = e.detail?.section || section.value }
let desabonner = null
onMounted(() => {
  lireMarque()
  document.addEventListener('adm:navigation', suivreNavigation)
  document.addEventListener('adm:themechange', lireMarque)
  desabonner = store.subscribe(() => { version.value++; lireMarque() })
})
onBeforeUnmount(() => {
  document.removeEventListener('adm:navigation', suivreNavigation)
  document.removeEventListener('adm:themechange', lireMarque)
  desabonner?.()
})
</script>

<template>
  <aside class="fixed inset-y-0 left-0 z-[100] hidden w-64 border-r border-sidebar-border min-[769px]:block">
    <MenuLateral :section="section" :marque="marque" :version="version" @espace="changerEspace" />
  </aside>

  <header class="fixed inset-x-0 top-0 z-[100] flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur min-[769px]:hidden">
    <Sheet v-model:open="menuOuvert">
      <SheetTrigger as-child>
        <Button variant="ghost" size="icon" aria-label="Ouvrir le menu"><Menu class="size-5" /></Button>
      </SheetTrigger>
      <SheetContent side="left" class="w-72 gap-0 border-sidebar-border bg-sidebar p-0 sm:max-w-72" :fermeture="false">
        <SheetTitle class="sr-only">Menu de l'administration</SheetTitle>
        <SheetDescription class="sr-only">Les pages de l'administration, l'espace et le compte.</SheetDescription>
        <MenuLateral :section="section" :marque="marque" :version="version" @naviguer="menuOuvert = false" @espace="changerEspace" />
      </SheetContent>
    </Sheet>
    <Separator orientation="vertical" class="!h-4" />
    <span class="truncate text-sm font-medium">{{ libelleSection(section) }}</span>
  </header>

  <Messages />
  <Confirmation />
</template>
