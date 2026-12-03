<script setup>
import { computed, inject } from 'vue'
import { Camera01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import Icone from '@/components/Icone.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { ilYA } from '@/lib/dates.js'
import { ICONE_CATEGORIE, categorieDe, couleurStatut, libelleCategorie, libelleStatut } from './referentiel.js'

/* Une ligne de la file : la catégorie et la référence du signalement, quand
 * et où il a été déposé, le début de sa description, son statut et s'il est
 * publié. Toute la ligne ouvre le signalement. */
const props = defineProps({ signalement: { type: Object, required: true } })
const emit = defineEmits(['ouvrir'])
const { formatDate } = inject('contexte')
const referentiel = inject('referentiel')

const s = computed(() => props.signalement)
const categorie = computed(() => categorieDe(referentiel, s.value.category_key))
const lieu = computed(() => [ilYA(s.value.created_at, formatDate), s.value.adresse].filter(Boolean).join(' · '))
</script>

<template>
  <Item role="listitem" :data-id="s.id" class="relative transition-colors hover:bg-muted/40">
    <ItemMedia><TuileIcone :icone="categorie?.icon_class" :couleur="categorie?.color" :repli="ICONE_CATEGORIE" /></ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle class="font-sans">
        <button type="button" class="text-left outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline" @click="emit('ouvrir')">
          {{ libelleCategorie(referentiel, s.category_key) }}
        </button>
        <span class="font-mono text-xs font-normal whitespace-nowrap text-muted-foreground">{{ s.reference }}</span>
      </ItemTitle>
      <ItemDescription class="line-clamp-1 text-[0.8rem]">{{ lieu }}</ItemDescription>
      <p v-if="s.description" class="line-clamp-1 text-sm text-foreground/80">{{ s.description }}</p>
    </ItemContent>
    <ItemActions class="hidden shrink-0 sm:flex">
      <span v-if="s.photo_path || s.photo_url" class="text-muted-foreground [&_svg]:size-4" title="Photo jointe">
        <Icone :icone="Camera01Icon" /><span class="sr-only">Photo jointe</span>
      </span>
      <Badge v-if="s.published" variant="success"><Icone :icone="Tick02Icon" /> Publié</Badge>
      <PastilleEtat :libelle="libelleStatut(referentiel, s.statut_key)" :couleur="couleurStatut(referentiel, s.statut_key)" />
    </ItemActions>
    <div class="flex basis-full flex-wrap items-center gap-2 pl-[3.375rem] sm:hidden">
      <PastilleEtat :libelle="libelleStatut(referentiel, s.statut_key)" :couleur="couleurStatut(referentiel, s.statut_key)" />
      <Badge v-if="s.published" variant="success"><Icone :icone="Tick02Icon" /> Publié</Badge>
    </div>
  </Item>
</template>
