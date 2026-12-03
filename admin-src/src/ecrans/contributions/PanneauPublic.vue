<script setup>
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { couleurCategorie, iconeCategorie, nomCategorie } from '@/lib/categories.js'

/* Les catégories telles que les habitants les voient dans le panneau Carte
 * de la carte publique (modules/carte/carte-nav.js) : même ordre, même icône,
 * même couleur. Elle suit la liste à mesure qu'on la range. */
defineProps({ categories: { type: Array, required: true } })
</script>

<template>
  <div class="rounded-4xl bg-muted/50 p-3 ring-1 ring-foreground/5 dark:ring-foreground/10">
    <p class="px-2 pt-1 pb-2.5 text-xs font-medium text-muted-foreground">Catégories</p>
    <TransitionGroup tag="ul" move-class="transition-transform duration-300 ease-out" class="space-y-1" aria-label="Le panneau Carte de la carte publique">
      <li
        v-for="c in categories"
        :key="c.category"
        class="flex items-center gap-3 rounded-2xl bg-background px-2.5 py-2 shadow-xs ring-1 ring-foreground/5"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-xl text-sm"
          :style="{ color: couleurCategorie(c, '#52525B'), background: `color-mix(in oklab, ${couleurCategorie(c, '#52525B')} 14%, transparent)` }"
          aria-hidden="true"
        ><i :class="iconeCategorie(c)" /></span>
        <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ nomCategorie(c) }}</span>
        <Icone :icone="ArrowRight01Icon" class="size-4 text-muted-foreground" />
      </li>
    </TransitionGroup>
  </div>
</template>
