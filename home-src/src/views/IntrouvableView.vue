<template>
  <section class="conteneur flex min-h-[70vh] items-center justify-center pt-28 pb-16 sm:pt-36">
    <Empty class="max-w-lg border-0 p-0">
      <EmptyHeader class="max-w-md">
        <EmptyMedia variant="icon" class="size-12 rounded-xl [&_svg:not([class*='size-'])]:size-6">
          <Icone :icone="Route03Icon" />
        </EmptyMedia>
        <h1 class="titre-bloc">Cette page n'existe pas</h1>
        <EmptyDescription class="texte">
          L'adresse est peut-être mal tapée, ou la page a changé de place.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Bouton to="/" taille="lg">Retour à l'accueil</Bouton>
      </EmptyContent>
    </Empty>
  </section>
</template>

<script setup>
import { Route03Icon } from '@hugeicons/core-free-icons'
import Bouton from '@/components/Bouton.vue'
import Icone from '@/components/Icone.vue'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia } from '@/components/ui/empty'

/* Le titre est le h1 de la page, à la taille des titres du site (celui
 * d'Empty est un div en petit). Une adresse que le site ne connaît pas. Netlify la sert avec le code 404
 * (dernière règle de _redirects, page prérendue /home/404.html) ; le routeur
 * l'affiche aussi pour un lien interne cassé. */
</script>
