<script setup>
import { MapsLocation01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

/* Une adresse de ville que la base ne connaît pas. */
</script>

<template>
  <main class="flex min-h-dvh items-center justify-center p-6">
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><Icone :icone="MapsLocation01Icon" /></EmptyMedia>
        <EmptyTitle>Cette carte n'existe pas</EmptyTitle>
        <EmptyDescription>L'adresse ne correspond à aucun espace Open Projets. Vérifiez-la, ou retrouvez votre commune dans la liste des villes.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button as="a" href="https://openprojets.com/ville/">Voir les villes</Button>
      </EmptyContent>
    </Empty>
  </main>
</template>
