<script setup>
import { computed } from 'vue'
import { ArrowDown01Icon, SentIcon, Tick02Icon, UserIcon, UserRemove01Icon } from '@hugeicons/core-free-icons'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import { ilYA, formatDate } from '@/lib/dates.js'
import { initiales, nomLisible } from '@/lib/texte.js'
import { ROLES, autresEspaces, jamaisConnecte, libelleRole, retirable, roleFige } from './equipe.js'
import { store } from '@/lib/store.js'

/* Une personne de l'équipe : son nom tiré de son adresse, son adresse, sa
 * dernière connexion ou son invitation restée sans suite, les autres espaces
 * où elle a accès. À droite, renvoyer son invitation, son rôle, qu'on change
 * d'un menu quand la base le permet, et le retrait de son accès à l'espace.
 * Rendue dans un TooltipProvider. */
const props = defineProps({
  utilisateur: { type: Object, required: true },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['renvoyer', 'role', 'retirer'])

const u = computed(() => props.utilisateur)
const fige = computed(() => roleFige(u.value, store))
const ailleurs = computed(() => autresEspaces(u.value, store.city))
const activite = computed(() => (u.value.last_sign_in_at
  ? `Dernière connexion ${ilYA(u.value.last_sign_in_at)}`
  : `Invité le ${formatDate(u.value.created_at)}`))
</script>

<template>
  <li :data-user-id="u.id" class="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
    <div class="flex min-w-0 flex-1 items-center gap-3.5">
      <Avatar class="size-11">
        <AvatarFallback :class="['font-medium', u.role === 'admin' ? 'bg-foreground text-background' : '']">{{ initiales(u.email) }}</AvatarFallback>
      </Avatar>
      <div class="min-w-0">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span class="truncate font-medium">{{ nomLisible(u.email) || u.email }}</span>
          <Badge v-if="u.id === store.user?.id" variant="secondary">Vous</Badge>
          <Badge v-if="jamaisConnecte(u)" variant="outline" title="Cette personne n'a jamais ouvert le lien de son invitation">Jamais connecté</Badge>
        </p>
        <p class="mt-0.5 truncate text-sm text-muted-foreground">{{ u.email }}</p>
        <p class="mt-1 text-xs text-muted-foreground">
          {{ activite }}<template v-if="ailleurs.length">. Aussi dans {{ ailleurs.join(', ') }}</template>
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2 pl-[3.625rem] sm:shrink-0 sm:pl-0">
      <Button
        v-if="jamaisConnecte(u)"
        variant="outline"
        size="sm"
        data-action="resend-invite"
        :data-user-id="u.id"
        :disabled="occupe"
        :aria-label="`Renvoyer l'invitation à ${u.email}`"
        @click="emit('renvoyer')"
      >
        <Icone :icone="SentIcon" /> Renvoyer<span class="hidden lg:inline"> l'invitation</span>
      </Button>

      <!-- Un rôle que la base ne laisse pas changer d'ici : dit, avec la raison au survol -->
      <Tooltip v-if="fige">
        <TooltipTrigger as-child>
          <span tabindex="0" class="inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30 sm:w-48 [&_svg]:size-4">
            <Icone :icone="ROLES[u.role]?.icone || UserIcon" />
            {{ libelleRole(u) }}
            <span class="sr-only">. {{ fige }}</span>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" class="text-pretty">{{ fige }}</TooltipContent>
      </Tooltip>
      <DropdownMenu v-else>
        <DropdownMenuTrigger as-child>
          <Button
            variant="outline"
            size="sm"
            class="justify-between gap-3 sm:w-48"
            :disabled="occupe"
            :aria-label="`Rôle de ${u.email} : ${libelleRole(u)}. Changer le rôle`"
          >
            <span class="inline-flex items-center gap-2">
              <Icone :icone="ROLES[u.role]?.icone || UserIcon" />
              {{ libelleRole(u) }}
            </span>
            <Icone :icone="ArrowDown01Icon" class="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-80">
          <DropdownMenuLabel>Rôle dans l'espace</DropdownMenuLabel>
          <DropdownMenuItem
            v-for="(r, cle) in ROLES"
            :key="cle"
            class="items-start py-2.5"
            :data-action="cle === u.role ? undefined : 'toggle-role'"
            :data-user-id="u.id"
            @select="emit('role', cle)"
          >
            <Icone :icone="r.icone" class="mt-0.5" />
            <span class="grid flex-1 gap-0.5">
              <span class="font-medium">{{ r.libelle }}</span>
              <span class="text-xs text-pretty opacity-70">{{ r.texte }}</span>
            </span>
            <template v-if="cle === u.role">
              <Icone :icone="Tick02Icon" class="mt-0.5" />
              <span class="sr-only">, rôle actuel</span>
            </template>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Tooltip v-if="retirable(u, store)">
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="text-muted-foreground hover:text-destructive"
            data-action="remove-access"
            :data-user-id="u.id"
            :disabled="occupe"
            :aria-label="`Retirer l'accès de ${u.email}`"
            @click="emit('retirer')"
          >
            <Icone :icone="UserRemove01Icon" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Retirer l'accès</TooltipContent>
      </Tooltip>
      <!-- La place du bouton reste tenue : les rôles gardent leur colonne -->
      <span v-else class="hidden size-8 sm:block" aria-hidden="true" />
    </div>
  </li>
</template>
