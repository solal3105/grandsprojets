<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ConfigProvider } from 'reka-ui'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import * as api from '@/lib/api.js'
import { HEX6 } from '@/lib/couleur.js'
import { store } from '@/lib/store.js'
import { useTheme } from '@/lib/theme.js'
import Confirmation from '@/cadre/Confirmation.vue'
import MenuLateral from '@/cadre/MenuLateral.vue'
import { PAGE, allerAuContenu } from '@/cadre/page-ouverte.js'
import SessionPerdue from '@/cadre/SessionPerdue.vue'
import { pageDe } from '@/cadre/sections.js'

/* L'administration : le menu latéral, posé à gauche sur ordinateur et ouvert
 * depuis une barre sur téléphone, la page ouverte à côté, en panneau arrondi
 * sur le fond du menu, l'avis d'une session fermée pendant une saisie, et les
 * messages et la fenêtre de confirmation de toutes les pages. Changer d'espace remonte la page sur le nouvel espace.
 * Le premier arrêt du clavier mène au contenu, par-dessus le menu : le lien
 * se cache au-dessus de l'écran tant qu'il n'a pas le focus (pas de sr-only,
 * que la feuille de Font Awesome redéfinit hors des couches de Tailwind). Sur un
 * écran étroit, la barre du haut reste à l'écran ; quand l'écran est aussi
 * bas que la hauteur où le contenu doit encore se lire (256 px CSS, WCAG
 * 1.4.10 : un portable zoomé à 400 %), elle défile avec la page, pour ne pas
 * en prendre le tiers. */
const route = useRoute()
const { theme } = useTheme()

const section = computed(() => route.meta.section || '')
const page = computed(() => pageDe(section.value))
const marque = ref({ nom: '', logo: '', sombre: false, couleur: '' })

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

// La marque est celle de l'espace : elle se relit quand on en change, quand
// la page Structure la modifie, et au changement de thème (un espace peut
// avoir un logo pour fond sombre)
watch([() => store.city, () => store.versionMarque, theme], lireMarque, { immediate: true })
watch(() => store.city, (ville) => window.OPAnalytics?.setCity(ville), { immediate: true })
</script>

<template>
  <ConfigProvider locale="fr">
    <a :href="`#${PAGE}`" class="fixed top-3 left-3 z-50 rounded-xl bg-background px-4 py-2.5 text-sm font-medium shadow-lg ring-3 ring-ring/50 outline-none not-focus:-translate-y-[200%]" @click.prevent="allerAuContenu">Aller au contenu</a>
    <SidebarProvider>
      <MenuLateral :section="section" :marque="marque" />

      <SidebarInset id="adm-content" class="min-w-0 overflow-x-clip">
        <!-- Sur téléphone : une barre en haut ouvre le menu -->
        <header class="fixed inset-x-0 top-0 z-40 flex [@media(max-height:256px)]:absolute h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-xl backdrop-saturate-150 md:hidden">
          <SidebarTrigger class="size-9" />
          <Separator orientation="vertical" class="mx-1 h-4! data-[orientation=vertical]:self-center" />
          <span class="truncate text-sm font-medium">{{ page?.libelle || 'Administration' }}</span>
        </header>

        <div :id="PAGE" tabindex="-1" :class="['outline-none', route.meta.plein ? 'flex flex-1 flex-col pt-14 md:pt-0' : 'mx-auto w-full max-w-[1320px] flex-1 px-4 pt-[72px] pb-5 md:px-10 md:py-9']">
          <SessionPerdue />
          <RouterView v-slot="{ Component }">
            <div :key="`${section}:${store.city}`" :class="['animate-in fade-in slide-in-from-bottom-4 duration-300', route.meta.plein && 'flex min-h-0 flex-1 flex-col']">
              <component :is="Component" />
            </div>
          </RouterView>
        </div>
      </SidebarInset>
    </SidebarProvider>

    <!-- Les messages se posent au-dessus de la barre d'enregistrement, qui flotte
         en bas des pages : un message d'erreur ne couvre plus son bouton -->
    <Toaster :theme="theme" position="bottom-right" close-button :offset="{ bottom: '88px' }" :mobile-offset="{ bottom: '84px' }" />
    <Confirmation />
  </ConfigProvider>
</template>

<style>
/* Tant que la barre du haut reste à l'écran, ce qui prend le focus ou vers
   quoi la page défile s'arrête sous elle (h-14), au lieu de passer dessous */
@media (width < 48rem) and (height > 256px) {
  html { scroll-padding-top: 3.5rem; }
}
</style>
