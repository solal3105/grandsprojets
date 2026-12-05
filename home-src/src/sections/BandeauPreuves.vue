<template>
  <!-- Les preuves, juste sous la démonstration : un acheteur public cherche
       d'abord s'il peut acheter simplement, puis qui a déjà parlé de nous. -->
  <section class="border-y border-line bg-paper" aria-labelledby="preuves-titre">
    <div class="conteneur">
      <h2 id="preuves-titre" class="sr-only">Ce qui se vérifie sur Open Projets</h2>
      <ul class="grid grid-cols-1 gap-px bg-line sm:-mx-7 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="p in preuves" :key="p.cle" class="bg-paper">
          <a :href="p.url" target="_blank" rel="noopener" class="group flex h-full flex-col gap-5 py-8 sm:px-7 lg:py-10">
            <span class="flex h-10 items-center">
              <img :src="`${base}${p.logo}`" :alt="p.logoAlt" loading="lazy" class="w-auto max-w-[150px] object-contain object-left" :class="p.hauteurLogo" />
            </span>
            <span>
              <span class="flex items-center gap-1.5 font-heading text-[16px] font-medium tracking-[-0.01em] text-ink">
                {{ p.titre }}
                <Icone :icone="ArrowUpRight01Icon" class="h-3.5 w-3.5 text-ink-muted transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px" />
              </span>
              <span class="mt-1.5 block text-[14px] leading-relaxed text-ink-muted">{{ p.texte }}</span>
            </span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { preuves } from '../data/vitrine.js'

const base = import.meta.env.BASE_URL
</script>
