<script setup>
import { Motion } from 'motion-v'
import { computed } from 'vue'
import { ArrowRight01Icon, ArrowUpRight01Icon, Calendar03Icon, Route01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'
import BarreDetail from '@/components/vue/BarreDetail.vue'
import { Button } from '@/components/ui/button'
import { adresseFiche } from '@/lib/donnees/projets.js'
import { dateLongue } from '@admin/dates.js'
import { resumeTrace } from '@admin/geo.js'
import { projectLinkLabel } from '@projet-seo'

/* La présentation d'un projet dans le panneau : son image, sa catégorie, son
 * nom et son résumé, puis le chemin vers sa fiche complète et son site. */
const props = defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  entites: { type: Array, default: () => [] },
  ville: { type: String, required: true },
})
defineEmits(['fermer'])

const trace = computed(() => resumeTrace(props.entites))
const misEnLigne = computed(() => dateLongue(props.projet.creeLe))
const entree = (i) => ({ initial: { opacity: 0, y: 10, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { delay: 0.08 + i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] } })
</script>

<template>
  <article class="pt-1">
    <BarreDetail retour="Tous les projets" @fermer="$emit('fermer')" />

    <Motion
      class="relative mt-3 aspect-[16/10] overflow-hidden rounded-3xl bg-muted"
      :initial="{ opacity: 0, scale: 0.97 }"
      :animate="{ opacity: 1, scale: 1 }"
      :transition="{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }"
    >
      <Motion
        v-if="projet.couverture"
        class="size-full"
        :initial="{ scale: 1.08 }"
        :animate="{ scale: 1 }"
        :transition="{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }"
      >
        <!-- La petite, déjà là depuis la liste, tient la place de la grande jusqu'à son arrivée -->
        <Photo :src="projet.couverture" format="petite" class="absolute inset-0 size-full object-cover" />
        <Photo :src="projet.couverture" format="grande" class="relative size-full object-cover" />
      </Motion>
      <div
        v-else
        class="flex size-full items-center justify-center"
        :style="categorie ? { background: `radial-gradient(120% 90% at 30% 20%, color-mix(in oklab, ${categorie.couleur} 26%, transparent), color-mix(in oklab, ${categorie.couleur} 6%, transparent))` } : null"
      >
        <IconeDonnee :icone="categorie?.icone" :couleur="categorie?.couleur" plein class="size-16 rounded-3xl text-2xl shadow-lg" />
      </div>
    </Motion>

    <Motion v-bind="entree(0)" class="mt-5 flex items-center gap-2 text-[0.8125rem] font-medium">
      <i v-if="categorie" :class="[categorie.icone, 'text-[0.75rem]']" :style="{ color: categorie.couleur }" aria-hidden="true" />
      <span>{{ categorie?.nom || projet.categorie }}</span>
    </Motion>
    <Motion v-bind="entree(1)" as="h3" class="mt-1.5 font-heading text-[1.625rem] leading-[1.15] font-semibold tracking-tight text-balance">
      {{ projet.nom }}
    </Motion>
    <Motion v-if="projet.resume || projet.description" v-bind="entree(2)" as="p" class="mt-3 line-clamp-5 text-[0.9375rem] leading-relaxed text-foreground/75">
      {{ projet.resume || projet.description }}
    </Motion>

    <Motion v-bind="entree(3)" class="mt-5 flex flex-wrap gap-2">
      <Button as-child size="lg">
        <RouterLink :to="adresseFiche(ville, projet)">
          Lire la fiche du projet
          <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
        </RouterLink>
      </Button>
      <Button v-if="projet.siteOfficiel" as="a" :href="projet.siteOfficiel" target="_blank" rel="noopener noreferrer" variant="outline" size="lg">
        {{ projectLinkLabel(projet.siteOfficiel) }}
        <Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" />
      </Button>
    </Motion>

    <Motion v-bind="entree(4)" as="dl" class="mt-6 grid grid-cols-2 gap-2 text-[0.8125rem]">
      <div v-if="trace" class="rounded-2xl bg-foreground/[0.04] p-3">
        <dt class="flex items-center gap-1.5 text-muted-foreground"><Icone :icone="Route01Icon" class="size-3.5" />Sur la carte</dt>
        <dd class="mt-1 font-medium">{{ trace }}</dd>
      </div>
      <div v-if="misEnLigne" class="rounded-2xl bg-foreground/[0.04] p-3">
        <dt class="flex items-center gap-1.5 text-muted-foreground"><Icone :icone="Calendar03Icon" class="size-3.5" />En ligne depuis</dt>
        <dd class="mt-1 font-medium">{{ misEnLigne }}</dd>
      </div>
    </Motion>
  </article>
</template>
