<template>
  <div class="guide mx-auto max-w-[780px] px-6 py-10 sm:px-8">
    <header class="flex items-center gap-4">
      <img :src="`${base}img/logo-min-new.svg`" alt="Open Projets" class="size-12">
      <div>
        <h1 class="font-heading text-2xl font-semibold text-ink">{{ ROLES[role].titre }}</h1>
        <p class="text-[13px] text-ink-soft">Open Projets, édition du {{ aujourdhui }}</p>
      </div>
    </header>

    <nav aria-label="Sommaire" class="mt-8 border-y border-line py-6">
      <h2 class="text-[15px] font-semibold text-ink">Sommaire</h2>
      <ol class="mt-3 list-decimal space-y-1 pl-5 text-[14px] text-ink-soft">
        <li v-for="r in rubriques" :key="r.id"><a :href="'#' + r.id" class="hover:text-ink">{{ r.titre }}</a></li>
      </ol>
    </nav>

    <section v-for="r in rubriques" :id="r.id" :key="r.id" class="rubrique mt-12">
      <h2 class="titre-bloc">{{ r.titre }}</h2>
      <p class="texte mt-2">{{ r.qui }}</p>
      <div class="mt-8 flex flex-col gap-10">
        <SujetAide v-for="s in r.sujets" :key="s.titre" :sujet="s" />
      </div>
    </section>

    <div class="no-print mt-14 flex flex-wrap justify-center gap-3 border-t border-line pt-8">
      <Bouton taille="sm" @click="imprimer"><Icone :icone="PrinterIcon" class="size-4" /> Imprimer ou enregistrer en PDF</Bouton>
      <Bouton to="/aide" variante="contour" taille="sm">Retour au centre d'aide</Bouton>
    </div>
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { PrinterIcon } from '@hugeicons/core-free-icons'
import Bouton from '@/components/Bouton.vue'
import SujetAide from '@/components/help/SujetAide.vue'
import { ROLES, guide } from '@/data/aide.js'

/* Le guide imprimable d'un rôle (/aide/guide-admin, /aide/guide-contributeur) :
 * les sujets de l'aide qui le concernent, à la suite, avec leur sommaire. */
const base = import.meta.env.BASE_URL
const route = useRoute()
const role = computed(() => (route.params.role === 'admin' ? 'administrateur' : 'contributeur'))
const rubriques = computed(() => guide(role.value))
const aujourdhui = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

const imprimer = () => window.print()
</script>

<style scoped>
@media print {
  .guide { max-width: none; padding: 0; }
  .rubrique { break-before: page; }
  .no-print { display: none; }
  :deep(.sujet) { break-inside: avoid; }
}
</style>
