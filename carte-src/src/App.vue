<script setup>
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useTheme } from '@admin/theme.js'

const { theme } = useTheme()
/* Une infobulle s'ouvre au survol et au focus du clavier (ignore-non-keyboard-focus),
 * jamais au focus qu'un menu rend à son bouton en se fermant après un toucher :
 * sur le téléphone, elle se posait sur le bouton d'en dessous et prenait ses touchers. */
</script>

<template>
  <TooltipProvider :delay-duration="300" ignore-non-keyboard-focus>
    <RouterView />
    <Toaster :theme="theme" position="top-center" />
  </TooltipProvider>
</template>
