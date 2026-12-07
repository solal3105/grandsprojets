<script setup>
import { ConfigProvider } from 'reka-ui'
import { Toaster } from '@/components/ui/sonner'
import { useTheme } from '@/lib/theme.js'
import ConfirmationAdresse from './ConfirmationAdresse.vue'

/* L'essai public : la page ouverte (le choix de la commune ou les questions),
 * la confirmation d'une adresse quand on arrive par le lien reçu, et les
 * messages de la page. */
const { theme } = useTheme()
</script>

<template>
  <ConfigProvider locale="fr">
    <RouterView />
    <ConfirmationAdresse />
    <Toaster :theme="theme" position="bottom-center" close-button />
  </ConfigProvider>
</template>
