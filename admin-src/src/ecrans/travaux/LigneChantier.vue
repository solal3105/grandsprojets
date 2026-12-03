<script setup>
import { computed, inject } from 'vue'
import { Clock01Icon, Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tick02Icon, ViewOffSlashIcon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import Icone from '@/components/Icone.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses } from './adresses.js'
import { ICONE_CHANTIER, etatDe, periode } from './etat.js'

/* Une ligne de la liste des chantiers : son icône sur la carte, son nom, sa
 * nature, ses dates et son adresse, son avancement et s'il attend d'être
 * publié. Le nom ouvre le chantier ; quand la carte lit un flux open data, la
 * ligne se lit seulement. */
const props = defineProps({
  chantier: { type: Object, required: true },
  couleur: { type: String, default: '' },
  lectureSeule: { type: Boolean, default: false },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['publier', 'supprimer'])
const { store, formatDate } = inject('contexte')
const naviguer = inject('naviguer')

const c = computed(() => props.chantier)
const nom = computed(() => c.value.name || 'Chantier sans nom')
const etat = computed(() => etatDe(c.value.etat))
const details = computed(() => [c.value.nature, periode(c.value.date_debut, c.value.date_fin, formatDate), c.value.localisation].filter(Boolean).join(' · '))
const aValider = computed(() => !c.value.approved && !props.lectureSeule)
</script>

<template>
  <Item role="listitem" :data-id="c.id" class="relative transition-colors hover:bg-muted/40">
    <ItemMedia><TuileIcone :icone="c.icon" :couleur="couleur" :repli="ICONE_CHANTIER" /></ItemMedia>
    <ItemContent class="min-w-0">
      <ItemTitle class="font-sans">
        <span v-if="lectureSeule">{{ nom }}</span>
        <a
          v-else
          :href="adresses.chantier(c.id)"
          class="line-clamp-2 outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline"
          @click="suivreLien($event, adresses.chantier(c.id), { navigate: naviguer })"
        >{{ nom }}</a>
      </ItemTitle>
      <ItemDescription v-if="details" class="line-clamp-2 text-[0.8rem] sm:line-clamp-1">{{ details }}</ItemDescription>
    </ItemContent>

    <ItemActions class="relative z-10 shrink-0 gap-2">
      <Badge v-if="aValider" variant="warning" class="hidden sm:inline-flex"><Icone :icone="Clock01Icon" /> À valider</Badge>
      <PastilleEtat :libelle="etat.libelle" :teinte="etat.point" class="hidden sm:inline-flex" />
      <template v-if="!lectureSeule">
        <Button v-if="store.isAdmin && aValider" variant="outline" size="sm" class="hidden md:inline-flex" data-action="approve" :data-id="c.id" :disabled="occupe" @click="emit('publier', true)">
          <Icone :icone="Tick02Icon" /> Publier
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="icon-sm" :disabled="occupe" :aria-label="`Actions du chantier ${nom}`">
              <Icone :icone="MoreHorizontalIcon" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-52">
            <DropdownMenuItem data-action="edit" :data-id="c.id" @select="naviguer(adresses.chantier(c.id))"><Icone :icone="PencilEdit02Icon" /> Modifier</DropdownMenuItem>
            <DropdownMenuItem v-if="store.isAdmin && aValider" class="md:hidden" @select="emit('publier', true)"><Icone :icone="Tick02Icon" /> Publier sur la carte</DropdownMenuItem>
            <DropdownMenuItem v-if="store.isAdmin && c.approved" data-action="unapprove" :data-id="c.id" @select="emit('publier', false)"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" data-action="delete" :data-id="c.id" @select="emit('supprimer')"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </template>
    </ItemActions>

    <div class="flex basis-full flex-wrap items-center gap-2 pl-[3.375rem] sm:hidden">
      <PastilleEtat :libelle="etat.libelle" :teinte="etat.point" />
      <Badge v-if="aValider" variant="warning"><Icone :icone="Clock01Icon" /> À valider</Badge>
    </div>
  </Item>
</template>
