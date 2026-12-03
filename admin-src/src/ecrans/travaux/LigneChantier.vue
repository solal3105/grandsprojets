<script setup>
import { computed, inject } from 'vue'
import { Alert02Icon, Clock01Icon, Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tick02Icon, ViewOffSlashIcon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses } from './adresses.js'
import { ICONE_CHANTIER, avancementDe, etatDe, periode } from './etat.js'

/* Une ligne de la liste des chantiers : son icône sur la carte, son nom, sa
 * nature et son adresse, puis où il en est (une barre du temps écoulé entre
 * ses dates, « Finit dans 12 jours ») et s'il attend d'être publié. La ligne
 * répond à la carte : survolée, son chantier grossit ; cliquée, il est
 * cadré (`choisir`). Le nom ouvre le chantier ; quand la carte lit un flux
 * open data, la ligne se lit seulement et son nom choisit le chantier. Un
 * chantier saisi encore en cours alors que sa fin est passée le signale. */
const props = defineProps({
  chantier: { type: Object, required: true },
  couleur: { type: String, default: '' },
  lectureSeule: { type: Boolean, default: false },
  occupe: { type: Boolean, default: false },
  choisi: { type: Boolean, default: false },
})
const emit = defineEmits(['publier', 'supprimer', 'choisir', 'survoler'])
const { store, formatDate } = inject('contexte')
const naviguer = inject('naviguer')

const c = computed(() => props.chantier)
const nom = computed(() => c.value.name || 'Chantier sans nom')
const etat = computed(() => etatDe(c.value.etat))
const details = computed(() => [c.value.nature, c.value.localisation].filter(Boolean).join(' · '))
const dates = computed(() => periode(c.value.date_debut, c.value.date_fin, formatDate))
const avancement = computed(() => avancementDe(c.value))
const aValider = computed(() => !c.value.approved && !props.lectureSeule)
const depasse = computed(() => avancement.value.depasse && !props.lectureSeule)

// Un clic sur la ligne choisit le chantier, sauf sur ce qui a déjà son geste (lien, bouton, menu)
function cliquer(e) {
  if (e.target.closest('a, button, [role="menuitem"]')) return
  emit('choisir')
}
</script>

<template>
  <Item
    role="listitem"
    :data-id="c.id"
    :aria-current="choisi ? 'true' : undefined"
    :class="['relative cursor-pointer items-start transition-colors hover:bg-muted/40', choisi && 'bg-muted/60 hover:bg-muted/60']"
    @click="cliquer"
    @mouseenter="emit('survoler', String(c.id))"
    @mouseleave="emit('survoler', null)"
  >
    <span v-if="choisi" class="absolute inset-y-3 left-0 w-1 rounded-r-full" :style="{ backgroundColor: etat.trait }" aria-hidden="true" />
    <ItemMedia class="mt-0.5"><TuileIcone :icone="c.icon" :couleur="couleur" :repli="ICONE_CHANTIER" /></ItemMedia>
    <ItemContent class="min-w-0 gap-1.5">
      <ItemTitle class="w-full font-sans">
        <button v-if="lectureSeule" type="button" class="line-clamp-2 text-left outline-none hover:underline focus-visible:underline" @click="emit('choisir')">{{ nom }}</button>
        <a
          v-else
          :href="adresses.chantier(c.id)"
          class="line-clamp-2 outline-none hover:underline focus-visible:underline"
          @click="suivreLien($event, adresses.chantier(c.id), { navigate: naviguer })"
        >{{ nom }}</a>
      </ItemTitle>
      <ItemDescription v-if="details" class="line-clamp-1 text-[0.8rem]">{{ details }}</ItemDescription>
      <div class="mt-1 flex w-full flex-wrap items-center gap-x-3 gap-y-1.5">
        <PastilleEtat :libelle="etat.libelle" :teinte="etat.point" />
        <Progress
          v-if="avancement.part !== null"
          :model-value="Math.round(avancement.part * 100)"
          :get-value-label="(v) => `${v} % du temps du chantier écoulé`"
          class="h-1.5 w-16 shrink-0 sm:w-20 [&>[data-slot=progress-indicator]]:rounded-full [&>[data-slot=progress-indicator]]:bg-(--trait)"
          :style="{ '--trait': etat.trait }"
        />
        <span class="text-xs font-medium text-foreground/80">{{ avancement.texte }}</span>
        <Tooltip v-if="dates">
          <TooltipTrigger as-child>
            <span class="truncate text-xs text-muted-foreground tabular-nums">{{ dates }}</span>
          </TooltipTrigger>
          <TooltipContent>Dates annoncées sur la carte publique</TooltipContent>
        </Tooltip>
      </div>
      <div v-if="aValider || depasse" class="mt-1 flex flex-wrap gap-1.5 sm:hidden">
        <Badge v-if="aValider" variant="outline"><Icone :icone="Clock01Icon" /> À valider</Badge>
        <Badge v-if="depasse" variant="warning"><Icone :icone="Alert02Icon" /> Fin passée</Badge>
      </div>
    </ItemContent>

    <ItemActions class="relative z-10 shrink-0 gap-2 self-center">
      <Tooltip v-if="depasse">
        <TooltipTrigger as-child>
          <Badge variant="warning" class="hidden sm:inline-flex"><Icone :icone="Alert02Icon" /> Fin passée</Badge>
        </TooltipTrigger>
        <TooltipContent class="max-w-64 text-pretty">Sa date de fin est passée mais il est encore « {{ etat.libelle }} » : passez-le en Terminé, ou repoussez sa fin.</TooltipContent>
      </Tooltip>
      <Badge v-if="aValider" variant="outline" class="hidden sm:inline-flex"><Icone :icone="Clock01Icon" /> À valider</Badge>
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
  </Item>
</template>
