<script setup>
import { computed, onBeforeUnmount, onBeforeUpdate, onUpdated, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  Clock01Icon, Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tick02Icon, ViewIcon, ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import BoutonAttente from '@/components/BoutonAttente.vue'
import Icone from '@/components/Icone.vue'
import { ilYA, formatDate } from '@/lib/dates.js'
import { adresses } from './adresses.js'
import { auteur, peutModifier } from './projets.js'
import ApercuCarte from './ApercuCarte.vue'
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'
import { premierAtteignable, rendreFocus } from '@/lib/focus.js'
import { store } from '@/lib/store.js'

/* Une ligne de la liste des projets : son image, son nom (lien vers sa page,
 * qui couvre toute la ligne), sa catégorie, qui l'a proposé et quand, son
 * état. Publier se fait depuis la ligne, les autres gestes depuis son menu.
 * Survoler l'image montre le projet tel qu'il paraît sur la carte publique ;
 * survoler la ligne éclaire le projet sur la carte voisine (`survol`), et
 * la ligne s'éclaire quand on survole son repère (`eclaire`). Pendant un
 * geste (`occupe`), ses boutons attendent sans perdre le focus. */
const props = defineProps({
  projet: { type: Object, required: true },
  categorie: { type: Object, default: null },
  equipe: { type: Map, default: null },
  occupe: { type: Boolean, default: false },
  eclaire: { type: Boolean, default: false },
})
const emit = defineEmits(['publier', 'supprimer', 'survol'])
const router = useRouter()

const nom = computed(() => props.projet.project_name || 'Sans nom')
const quand = computed(() => `${props.projet.approved ? 'Ajouté' : 'Proposé'} ${ilYA(props.projet.created_at)}`)
const par = computed(() => auteur(props.projet, store, props.equipe))
const menu = ref(false)
const ligne = ref(null)
const lien = ref(null)

/* Un geste retire le bouton qui avait le focus (Publier, une fois le projet
 * publié) : le focus va au nom du projet. La ligne quitte la liste (supprimée,
 * ou publiée hors du filtre « À valider ») : il va à la ligne voisine, après
 * la confirmation si elle est encore ouverte. */
let avaitFocus = false
// Supprimée depuis son menu : la confirmation tient le focus, la ligne le rendra en partant
let retiree = false
onBeforeUpdate(() => { avaitFocus = !!ligne.value?.contains(document.activeElement) })
onUpdated(() => {
  if (avaitFocus && document.activeElement === document.body) lien.value?.$el.focus()
  // Le geste fini, la ligne est toujours là : la suppression a été annulée ou refusée
  if (!props.occupe) retiree = false
})
onBeforeUnmount(() => {
  const li = ligne.value
  const voisine = li && (li.nextElementSibling || li.previousElementSibling)
  if (voisine && (li.contains(document.activeElement) || retiree)) rendreFocus(premierAtteignable(voisine), li)
})
function supprimer() { retiree = true; emit('supprimer') }
</script>

<template>
  <li
    ref="ligne"
    :data-id="projet.id"
    :data-eclaire="eclaire || undefined"
    class="group/ligne relative flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/50 data-eclaire:bg-muted/50 sm:px-5"
    @mouseenter="emit('survol', true)"
    @mouseleave="emit('survol', false)"
  >
    <HoverCard :open-delay="350" :close-delay="80">
      <HoverCardTrigger as-child>
        <RouterLink :to="adresses.projet(projet.id)" tabindex="-1" aria-hidden="true" class="relative z-10 shrink-0">
          <VignetteProjet :image="projet.cover_url" :categorie="categorie" class="size-14 rounded-2xl ring-1 ring-foreground/5 sm:h-14 sm:w-20" />
        </RouterLink>
      </HoverCardTrigger>
      <HoverCardContent side="right" align="start" :side-offset="12" class="w-72 p-0 ring-0 shadow-none bg-transparent">
        <p class="sr-only">Sur la carte publique</p>
        <ApercuCarte :image="projet.cover_url" :categorie="categorie" :nom-categorie="projet.category" :nom="projet.project_name || ''" :description="projet.description || ''" />
      </HoverCardContent>
    </HoverCard>

    <div class="min-w-0 flex-1">
      <RouterLink
        ref="lien"
        :to="adresses.projet(projet.id)"
        class="line-clamp-2 font-medium outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:underline"
      >{{ nom }}</RouterLink>
      <p class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] text-muted-foreground">
        <!-- Publié est l'état ordinaire : seul ce qui attend une validation se signale -->
        <Badge v-if="!projet.approved" variant="outline"><Icone :icone="Clock01Icon" /> À valider</Badge>
        <RepereCategorie :categorie="categorie" :nom="projet.category" />
        <span aria-hidden="true">·</span>
        <span>{{ quand }}<template v-if="par">, par {{ par }}</template></span>
      </p>
    </div>

    <div class="relative z-10 flex shrink-0 items-center gap-1">
      <BoutonAttente v-if="store.isAdmin && !projet.approved" variant="outline" size="sm" class="hidden md:inline-flex" data-action="approve" :data-id="projet.id" :indisponible="occupe" :aria-label="`Publier ${nom} sur la carte`" @click="emit('publier', true)">
        <Icone :icone="Tick02Icon" /> Publier
      </BoutonAttente>
      <DropdownMenu :open="menu" @update:open="(v) => { menu = v && !occupe }">
        <DropdownMenuTrigger as-child>
          <BoutonAttente variant="ghost" size="icon-sm" :indisponible="occupe" :aria-label="`Actions du projet ${nom}`">
            <Icone :icone="MoreHorizontalIcon" />
          </BoutonAttente>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-52">
          <DropdownMenuItem data-action="detail" :data-id="projet.id" @select="router.push(adresses.projet(projet.id))"><Icone :icone="ViewIcon" /> Ouvrir la page du projet</DropdownMenuItem>
          <DropdownMenuItem v-if="peutModifier(store, projet)" data-action="edit" :data-id="projet.id" @select="router.push(adresses.modifier(projet.id))"><Icone :icone="PencilEdit02Icon" /> Modifier</DropdownMenuItem>
          <DropdownMenuItem v-if="store.isAdmin && !projet.approved" class="md:hidden" @select="emit('publier', true)"><Icone :icone="Tick02Icon" /> Publier sur la carte</DropdownMenuItem>
          <DropdownMenuItem v-if="store.isAdmin && projet.approved" data-action="unapprove" :data-id="projet.id" @select="emit('publier', false)"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</DropdownMenuItem>
          <template v-if="peutModifier(store, projet)">
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" data-action="delete" :data-id="projet.id" @select="supprimer"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
          </template>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </li>
</template>
