<script setup>
import { ref, watchEffect } from 'vue'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import MenuAdministration from '@/cadre/MenuAdministration.vue'
import EcranDiagnostic from '@/diagnostic/EcranDiagnostic.vue'

/* La maquette : l'écran Diagnostic terrain dans le cadre de l'administration.
 * Le thème suit le réglage de l'appareil, puis le bouton de l'en-tête. */
const lire = () => { try { return localStorage.getItem('maquette.theme') } catch { return null } }
const parametre = new URLSearchParams(location.search).get('theme')
const sombre = ref(parametre ? parametre === 'sombre' : lire() ? lire() === 'sombre' : matchMedia('(prefers-color-scheme: dark)').matches)
watchEffect(() => document.documentElement.classList.toggle('dark', sombre.value))
function basculer() {
  sombre.value = !sombre.value
  try { localStorage.setItem('maquette.theme', sombre.value ? 'sombre' : 'clair') } catch { /* navigation privée */ }
}
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <SidebarProvider :default-open="false">
      <MenuAdministration />
      <SidebarInset class="min-w-0">
        <EcranDiagnostic :sombre="sombre" @theme="basculer" />
      </SidebarInset>
    </SidebarProvider>
  </TooltipProvider>
</template>
