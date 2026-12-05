<template>
  <section class="relative min-h-screen overflow-hidden pt-28 pb-24 sm:pt-36">
    <FondTrame class="inset-x-0 top-0 h-[560px]" />

    <div class="relative mx-auto max-w-[760px] px-5 sm:px-8">

      <!-- L'accueil : les rubriques, rangées comme le menu de l'administration -->
      <div v-if="!ouverte">
        <div class="mb-12 text-center">
          <h1 class="titre-page">Centre d'aide</h1>
          <p class="texte-intro mt-6">
            Ce que l'on fait dans l'administration d'Open Projets, page par page.
          </p>
        </div>

        <nav aria-label="Rubriques de l'aide" class="flex flex-col gap-3">
          <RouterLink
            v-for="r in RUBRIQUES"
            :key="r.id"
            :to="{ hash: '#' + r.id }"
            class="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-ink/15 hover:bg-paper sm:p-5"
          >
            <span :class="['flex size-11 shrink-0 items-center justify-center rounded-xl', TEINTES[r.teinte]]">
              <Icone :icone="r.icone" class="size-5" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-[15px] font-semibold text-ink">{{ r.titre }}</span>
              <span class="mt-0.5 block text-[14px] leading-snug text-ink-soft">{{ r.resume }}</span>
            </span>
            <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 text-ink-muted transition-colors group-hover:text-ink" />
          </RouterLink>
        </nav>

        <div class="mt-12 rounded-2xl border border-line bg-white p-6 text-center sm:p-8">
          <h2 class="font-heading text-lg font-semibold text-ink">Le guide à imprimer</h2>
          <p class="texte mx-auto mt-2 max-w-md">Les mêmes pages en un seul document, à enregistrer en PDF ou à imprimer pour un collègue.</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <Bouton v-for="(g, role) in ROLES" :key="role" :to="'/aide/guide-' + (role === 'administrateur' ? 'admin' : role)" variante="contour" taille="sm">
              <Icone :icone="PrinterIcon" class="size-4" /> {{ g.titre }}
            </Bouton>
          </div>
        </div>
      </div>

      <!-- Une rubrique ouverte -->
      <article v-else :id="ouverte.id" :key="ouverte.id" class="scroll-mt-28">
        <nav aria-label="Fil d'Ariane" class="mb-8 flex items-center gap-2 text-[13px]">
          <RouterLink :to="{ hash: '' }" class="text-ink-soft transition-colors hover:text-ink">Centre d'aide</RouterLink>
          <Icone :icone="ArrowRight01Icon" class="size-3 shrink-0 text-ink-muted" />
          <span class="truncate font-medium text-ink">{{ ouverte.titre }}</span>
        </nav>

        <header class="flex items-start gap-4">
          <span :class="['flex size-12 shrink-0 items-center justify-center rounded-xl', TEINTES[ouverte.teinte]]">
            <Icone :icone="ouverte.icone" class="size-6" />
          </span>
          <div>
            <h1 class="titre-bloc">{{ ouverte.titre }}</h1>
            <p class="texte mt-2">{{ ouverte.qui }}</p>
          </div>
        </header>

        <div class="mt-10 flex flex-col gap-12">
          <SujetAide v-for="s in ouverte.sujets" :key="s.titre" :sujet="s" />
        </div>

        <RouterLink
          v-if="suivante"
          :to="{ hash: '#' + suivante.id }"
          class="group mt-16 flex items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/15 hover:bg-paper"
        >
          <span>
            <span class="chapeau block">Rubrique suivante</span>
            <span class="mt-1 block text-[15px] font-semibold text-ink">{{ suivante.titre }}</span>
          </span>
          <Icone :icone="ArrowRight02Icon" class="size-4 shrink-0 text-ink-muted transition-colors group-hover:text-ink" />
        </RouterLink>
      </article>

    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight01Icon, ArrowRight02Icon, PrinterIcon } from '@hugeicons/core-free-icons'
import Bouton from '@/components/Bouton.vue'
import FondTrame from '@/components/FondTrame.vue'
import SujetAide from '@/components/help/SujetAide.vue'
import { ROLES, RUBRIQUES, rubrique } from '@/data/aide.js'

/* Le centre d'aide : la liste des rubriques, ou la rubrique que nomme
 * l'adresse (/aide#signalement). L'administration ouvre l'aide sur la
 * rubrique de la page où l'on se trouve. */

// La teinte d'une rubrique : celle de son module, l'encre pour le reste
const TEINTES = {
  encre: 'bg-ink/5 text-ink',
  carte: 'bg-mod-carte-soft text-mod-carte',
  participer: 'bg-mod-participer-soft text-mod-participer',
  travaux: 'bg-mod-travaux-soft text-mod-travaux',
  diagnostic: 'bg-mod-diagnostic-soft text-mod-diagnostic',
}

const route = useRoute()
const ouverte = computed(() => rubrique(route.hash.slice(1)))
const suivante = computed(() => RUBRIQUES[RUBRIQUES.indexOf(ouverte.value) + 1] || null)

// Une rubrique ouverte : le routeur vise son ancre. Le retour à la liste
// garde la même adresse sans ancre : on remonte en haut de page.
watch(ouverte, (r) => {
  if (r) window.OPAnalytics?.capture?.('help_section_opened', { category: r.id })
  else window.scrollTo({ top: 0 })
}, { immediate: true })
</script>
