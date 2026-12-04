<script setup>
import { MapsLocation01Icon, WifiDisconnected01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

/* Une adresse de ville que la base ne connaît pas, ou une base qui ne répond
 * pas : deux pages différentes, parce qu'on n'y fait pas la même chose. */
defineProps({ panne: { type: Boolean, default: false } })
const recharger = () => window.location.reload()
</script>

<template>
  <main class="flex min-h-dvh items-center justify-center p-6">
    <Empty v-if="panne">
      <EmptyHeader>
        <EmptyMedia variant="icon"><Icone :icone="WifiDisconnected01Icon" /></EmptyMedia>
        <EmptyTitle>La carte ne se charge pas</EmptyTitle>
        <EmptyDescription>Le service ne répond pas pour le moment, ou la connexion est coupée. Rechargez la page dans un instant.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button @click="recharger">Recharger la page</Button>
      </EmptyContent>
    </Empty>
    <Empty v-else>
      <EmptyHeader>
        <EmptyMedia variant="icon"><Icone :icone="MapsLocation01Icon" /></EmptyMedia>
        <EmptyTitle>Cette carte n'existe pas</EmptyTitle>
        <EmptyDescription>L'adresse ne correspond à aucun espace Open Projets. Vérifiez-la, ou retrouvez votre commune dans la liste des villes.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button as="a" href="/ville/">Voir les villes</Button>
      </EmptyContent>
    </Empty>
  </main>
</template>
