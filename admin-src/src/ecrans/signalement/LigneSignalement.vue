<script setup>
import { computed, inject } from 'vue'
import { Camera01Icon, Clock01Icon, Location01Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { ilYA, formatDate } from '@/lib/dates.js'
import { duree, joursDepuis } from './apercu.js'
import { ICONE_CATEGORIE, categorieDe, couleurStatut, libelleCategorie, libelleStatut } from './referentiel.js'

/* Une ligne de la file : la photo de l'habitant quand elle est publique
 * (sinon l'icône de la catégorie), la catégorie et la référence, le début de
 * la description, le lieu et l'âge, le statut. Un signalement à traiter qui
 * attend plus que le délai de rappel le dit en couleur. Toute la ligne ouvre
 * le signalement ; la survoler montre son point sur la carte. Le bouton de
 * la ligne porte la catégorie et la référence : deux signalements de la même
 * catégorie ne s'annoncent pas pareil. */
const props = defineProps({
  signalement: { type: Object, required: true },
  ouvert: { type: Boolean, default: false },
  alerte: { type: Number, default: 7 },
})
const emit = defineEmits(['ouvrir', 'survol'])
const referentiel = inject('referentiel')

const s = computed(() => props.signalement)
const categorie = computed(() => categorieDe(referentiel, s.value.category_key))
const attente = computed(() => (s.value.statut_key === 'nouveau' ? joursDepuis(s.value.created_at) : null))
const enRetard = computed(() => attente.value != null && attente.value > props.alerte)
</script>

<template>
  <Item
    role="listitem"
    :data-id="s.id"
    :class="['relative items-start transition-colors hover:bg-muted/40', ouvert && 'bg-primary/[0.05] hover:bg-primary/[0.07]']"
    @mouseenter="emit('survol', s.id)"
    @mouseleave="emit('survol', null)"
  >
    <ItemMedia class="relative">
      <template v-if="s.photo_url">
        <img :src="s.photo_url" alt="" loading="lazy" class="size-14 rounded-2xl bg-muted object-cover ring-1 ring-foreground/5">
        <TuileIcone :icone="categorie?.icon_class" :couleur="categorie?.color" :repli="ICONE_CATEGORIE" class="absolute -right-1.5 -bottom-1.5 size-6 rounded-lg bg-background! text-[0.6rem] ring-2 ring-background" />
      </template>
      <TuileIcone v-else :icone="categorie?.icon_class" :couleur="categorie?.color" :repli="ICONE_CATEGORIE" class="size-14 text-lg" />
    </ItemMedia>

    <ItemContent class="min-w-0 gap-1">
      <ItemTitle class="w-full font-sans">
        <button type="button" class="group/titre flex min-w-0 items-baseline gap-2 text-left outline-none after:absolute after:inset-0 after:content-['']" @click="emit('ouvrir')">
          <span class="truncate group-hover/titre:underline group-focus-visible/titre:underline">{{ libelleCategorie(referentiel, s.category_key) }}</span>
          <span class="font-mono text-xs font-normal whitespace-nowrap text-muted-foreground">{{ s.reference }}</span>
        </button>
      </ItemTitle>
      <p v-if="s.description" class="line-clamp-2 text-sm text-pretty text-foreground/80">{{ s.description }}</p>
      <ItemDescription class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] [&_svg]:size-3.5">
        <span v-if="s.adresse" class="inline-flex min-w-0 items-center gap-1"><Icone :icone="Location01Icon" class="shrink-0" /><span class="truncate">{{ s.adresse }}</span></span>
        <span :class="['inline-flex items-center gap-1 whitespace-nowrap', enRetard && 'font-medium text-warning']">
          <Icone :icone="Clock01Icon" />
          {{ enRetard ? `En attente depuis ${duree(attente)}` : ilYA(s.created_at) }}
        </span>
        <span v-if="s.photo_path && !s.photo_url" class="inline-flex items-center gap-1"><Icone :icone="Camera01Icon" /> Photo</span>
      </ItemDescription>
      <div class="flex flex-wrap items-center gap-2 pt-1 sm:hidden">
        <PastilleEtat :libelle="libelleStatut(referentiel, s.statut_key)" :couleur="couleurStatut(referentiel, s.statut_key)" />
      </div>
    </ItemContent>

    <ItemActions class="relative z-10 hidden shrink-0 self-center sm:flex">
      <Tooltip v-if="s.published">
        <TooltipTrigger as-child>
          <span class="flex size-6 items-center justify-center rounded-full bg-success/12 text-success [&_svg]:size-3.5" tabindex="0">
            <Icone :icone="ViewIcon" /><span class="sr-only">Publié sur la carte</span>
          </span>
        </TooltipTrigger>
        <TooltipContent>Publié sur la carte publique</TooltipContent>
      </Tooltip>
      <PastilleEtat :libelle="libelleStatut(referentiel, s.statut_key)" :couleur="couleurStatut(referentiel, s.statut_key)" />
    </ItemActions>
  </Item>
</template>
