<script setup>
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useTheme } from '@/composables/theme.js'

const { theme } = useTheme()
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <RouterView />
    <Toaster :theme="theme" position="top-center" />
  </TooltipProvider>
</template>
