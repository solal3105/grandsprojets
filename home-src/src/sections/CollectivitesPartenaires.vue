<template>
  <!-- Les collectivités partenaires, sous les preuves : après « peut-on
       acheter simplement », la question suivante est « qui s'en sert déjà ». -->
  <section class="border-b border-line bg-paper" aria-labelledby="partenaires-titre">
    <div class="conteneur flex flex-col gap-8 py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:py-14">
      <h2 id="partenaires-titre" class="shrink-0 font-heading text-lecture font-medium tracking-[-0.01em] text-ink">
        Nos collectivités partenaires
      </h2>
      <ul class="flex flex-wrap items-center gap-x-12 gap-y-8 lg:justify-end lg:gap-x-16">
        <li v-for="p in partenaires" :key="p.cle">
          <img
            :src="`${base}${p.logo}`" :alt="p.nom" :width="p.largeur" :height="p.hauteur"
            loading="lazy" class="w-auto max-w-none" :class="p.hauteurLogo"
          />
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { partenaires } from '../data/vitrine.js'

const base = import.meta.env.BASE_URL
</script>
