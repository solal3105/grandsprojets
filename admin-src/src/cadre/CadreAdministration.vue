<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import { useTheme } from '@/lib/theme.js'
import { HEX6 } from '@/lib/couleur.js'
import Confirmation from './Confirmation.vue'
import MenuLateral from './MenuLateral.vue'
import { pageDe } from './sections.js'

/* Le cadre de l'administration : le menu latéral, posé à gauche sur ordinateur,
 * ouvert depuis une barre sur téléphone. Les pages, anciennes ou en Vue,
 * s'affichent à côté. Il porte aussi les messages et la fenêtre de
 * confirmation de toutes les pages. Les pages, qui vivent hors de ce cadre,
 * sont posées à droite du menu par admin/admin-vue.css. */
const { store, api, router } = inject('contexte')
const theme = useTheme()

const section = ref(router.currentSection || 'contributions')
const marque = ref({ nom: '', logo: '', sombre: false, couleur: '' })
const page = computed(() => pageDe(section.value))

async function lireMarque() {
  try {
    const b = await api.getBranding()
    const sombre = theme.value === 'dark' && !!b?.dark_logo_url
    const couleur = HEX6.test(b?.primary_color || '') ? b.primary_color : ''
    marque.value = { nom: b?.brand_name || '', logo: (sombre ? b.dark_logo_url : b?.logo_url) || '', sombre, couleur }
  } catch (e) {
    console.warn('[administration] marque de l\'espace', e)
    marque.value = { nom: '', logo: '', sombre: false, couleur: '' }
  }
}

function changerEspace(code) {
  // La page se rafraîchit : l'ancienne s'estompe le temps du rechargement
  document.getElementById('adm-content')?.classList.add('adm-content--refreshing')
  store.setCity(code)
}

// La marque est celle de l'espace : elle se relit quand on en change
watch(() => store.city, lireMarque)

const suivreNavigation = (e) => { section.value = e.detail?.section || section.value }
onMounted(() => {
  lireMarque()
  document.addEventListener('adm:navigation', suivreNavigation)
  document.addEventListener('adm:themechange', lireMarque)
  document.addEventListener('adm:marque', lireMarque)
})
onBeforeUnmount(() => {
  document.removeEventListener('adm:navigation', suivreNavigation)
  document.removeEventListener('adm:themechange', lireMarque)
  document.removeEventListener('adm:marque', lireMarque)
})
</script>

<template>
  <SidebarProvider class="contents">
    <MenuLateral :section="section" :marque="marque" @espace="changerEspace" />

    <!-- Sur téléphone : une barre en haut ouvre le menu -->
    <header class="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-xl backdrop-saturate-150 md:hidden">
      <SidebarTrigger class="size-9" />
      <Separator orientation="vertical" class="mx-1 h-4! data-[orientation=vertical]:self-center" />
      <span class="truncate text-sm font-medium">{{ page?.libelle || 'Administration' }}</span>
    </header>
  </SidebarProvider>

  <!-- Les messages se posent au-dessus de la barre d'enregistrement, qui flotte
       en bas des pages : un message d'erreur ne couvre plus son bouton -->
  <Toaster :theme="theme" position="bottom-right" close-button :offset="{ bottom: '88px' }" :mobile-offset="{ bottom: '84px' }" />
  <Confirmation />
</template>
