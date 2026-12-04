<script setup>
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { computed } from 'vue'
import { urlCarte } from '@catalogue'
import Icone from '@/components/Icone.vue'
import { projets } from '@/lib/cartes/catalogue.js'
import { initialesNom } from '@admin/texte.js'

/* Une commune de la vitrine, sur le site : trois photos de ses projets, son
 * nom, et sa carte au bout du lien. */
const props = defineProps({ ville: { type: Object, required: true } })
const emit = defineEmits(['ouvrir'])
const photos = computed(() => props.ville.fiches.filter((f) => f.image).slice(0, 3))
</script>

<template>
  <a
    :href="urlCarte(ville.slug)"
    class="group block rounded-[1.75rem] bg-card p-2 ring-1 ring-foreground/[0.07] transition-[box-shadow,translate] duration-500 ease-sortie outline-none hover:-translate-y-1 hover:shadow-flottant focus-visible:ring-3 focus-visible:ring-ring/40"
    @click="emit('ouvrir', ville)"
  >
    <span class="grid aspect-[1.45] grid-cols-[1.7fr_1fr] grid-rows-2 gap-1.5 overflow-hidden rounded-[1.35rem]">
      <span
        v-for="(f, i) in photos"
        :key="f.image"
        class="relative overflow-hidden bg-muted"
        :class="[i === 0 && 'row-span-2', photos.length === 2 && i === 1 && 'row-span-2', photos.length === 1 && 'col-span-2 row-span-2']"
      >
        <img
          :src="f.image"
          alt=""
          loading="lazy"
          decoding="async"
          class="size-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.06]"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
      </span>
    </span>
    <span class="flex items-center gap-3 px-2.5 pt-3.5 pb-2">
      <span class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-black/[0.06]">
        <img v-if="ville.logo" :src="ville.logo" alt="" loading="lazy" decoding="async" class="size-full object-contain">
        <span v-else class="text-xs font-semibold text-neutral-500" aria-hidden="true">{{ initialesNom(ville.nom) }}</span>
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-lg leading-tight font-semibold tracking-tight">{{ ville.nom }}</span>
        <span class="block truncate text-sm text-muted-foreground">{{ [ville.departement, projets(ville.total)].filter(Boolean).join(' · ') }}</span>
      </span>
      <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] transition-colors duration-300 group-hover:bg-foreground group-hover:text-background" aria-hidden="true">
        <Icone :icone="ArrowRight01Icon" class="size-5 transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </span>
    <span class="sr-only">Ouvrir la carte de {{ ville.nom }}</span>
  </a>
</template>
