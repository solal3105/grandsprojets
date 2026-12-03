<script setup>
import { computed, inject } from 'vue'
import {
  Clock01Icon, Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tick02Icon, ViewIcon, ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Icone from '@/components/Icone.vue'
import { ilYA } from '@/lib/dates.js'
import { suivreLien } from '@/lib/navigation.js'
import { adresses } from './adresses.js'
import { auteur, peutModifier } from './projets.js'
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'

/* Une ligne de la liste des projets : son image, son nom (lien vers sa page,
 * qui couvre toute la ligne), sa catégorie, qui l'a proposé et quand, son
 * état. Publier se fait depuis la ligne, les autres gestes depuis son menu.
 * Les repères des essais de l'ancien écran (.adm-list-item, data-action)
 * sont gardés. */
const props = defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  equipe: { type: Map, default: null },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['publier', 'supprimer'])
const { store, formatDate } = inject('contexte')
const naviguer = inject('naviguer')

const nom = computed(() => props.projet.project_name || 'Sans nom')
const quand = computed(() => `${props.projet.approved ? 'Ajouté' : 'Proposé'} ${ilYA(props.projet.created_at, formatDate)}`)
const par = computed(() => auteur(props.projet, store, props.equipe))
</script>

<template>
  <li
    :data-id="projet.id"
    :class="['adm-list-item group/ligne relative flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted/40 sm:px-6', projet.approved ? '' : 'adm-list-item--pending']"
  >
    <VignetteProjet :image="projet.cover_url" :categorie="categorie" class="size-14 rounded-2xl ring-1 ring-foreground/5 sm:h-14 sm:w-20" />

    <div class="min-w-0 flex-1">
      <a
        :href="adresses.projet(projet.id)"
        class="adm-list-item__name line-clamp-2 font-medium outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline"
        @click="suivreLien($event, adresses.projet(projet.id), { navigate: naviguer })"
      >{{ nom }}</a>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] text-muted-foreground">
        <RepereCategorie :categorie="categorie" :nom="projet.category" />
        <span aria-hidden="true">·</span>
        <span>{{ quand }}<template v-if="par">, par {{ par }}</template></span>
        <Badge v-if="projet.approved" variant="success" class="adm-badge adm-badge--success sm:hidden"><Icone :icone="Tick02Icon" /> Publié</Badge>
        <Badge v-else variant="warning" class="adm-badge adm-badge--warning sm:hidden"><Icone :icone="Clock01Icon" /> À valider</Badge>
      </p>
    </div>

    <Badge v-if="projet.approved" variant="success" class="adm-badge adm-badge--success hidden sm:inline-flex"><Icone :icone="Tick02Icon" /> Publié</Badge>
    <Badge v-else variant="warning" class="adm-badge adm-badge--warning hidden sm:inline-flex"><Icone :icone="Clock01Icon" /> À valider</Badge>

    <div class="relative z-10 flex shrink-0 items-center gap-1">
      <Button v-if="store.isAdmin && !projet.approved" variant="outline" size="sm" class="hidden md:inline-flex" data-action="approve" :data-id="projet.id" :disabled="occupe" @click="emit('publier', true)">
        <Icone :icone="Tick02Icon" /> Publier
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :disabled="occupe" :aria-label="`Actions du projet ${nom}`">
            <Icone :icone="MoreHorizontalIcon" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-52">
          <DropdownMenuItem data-action="detail" :data-id="projet.id" @select="naviguer(adresses.projet(projet.id))"><Icone :icone="ViewIcon" /> Ouvrir la page du projet</DropdownMenuItem>
          <DropdownMenuItem v-if="peutModifier(store, projet)" data-action="edit" :data-id="projet.id" @select="naviguer(adresses.modifier(projet.id))"><Icone :icone="PencilEdit02Icon" /> Modifier</DropdownMenuItem>
          <DropdownMenuItem v-if="store.isAdmin && !projet.approved" class="md:hidden" @select="emit('publier', true)"><Icone :icone="Tick02Icon" /> Publier sur la carte</DropdownMenuItem>
          <DropdownMenuItem v-if="store.isAdmin && projet.approved" data-action="unapprove" :data-id="projet.id" @select="emit('publier', false)"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</DropdownMenuItem>
          <template v-if="peutModifier(store, projet)">
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" data-action="delete" :data-id="projet.id" @select="emit('supprimer')"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
          </template>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </li>
</template>
