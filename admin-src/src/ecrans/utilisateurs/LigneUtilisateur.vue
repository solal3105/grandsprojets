<script setup>
import { computed, inject } from 'vue'
import { ArrowDown01Icon, SentIcon, Tick02Icon, UserIcon } from '@hugeicons/core-free-icons'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import { ilYA } from '@/lib/dates.js'
import { initiales, nomLisible } from '@/lib/texte.js'
import { NBSP, ROLES, autresEspaces, jamaisConnecte, libelleRole, roleFige } from './equipe.js'

/* Une personne de l'équipe : son nom tiré de son adresse, son adresse, sa
 * dernière connexion ou son invitation restée sans suite, les autres espaces
 * où elle a accès. À droite, renvoyer son invitation et son rôle, qu'on
 * change d'un menu quand la base le permet. Rendue dans un TooltipProvider. */
const props = defineProps({
  utilisateur: { type: Object, required: true },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['renvoyer', 'role'])
const { store, formatDate } = inject('contexte')

const u = computed(() => props.utilisateur)
const fige = computed(() => roleFige(u.value, store))
const ailleurs = computed(() => autresEspaces(u.value, store.city))
const activite = computed(() => (u.value.last_sign_in_at
  ? `Dernière connexion ${ilYA(u.value.last_sign_in_at, formatDate)}`
  : `Invité le ${formatDate(u.value.created_at)}`))
</script>

<template>
  <li :data-user-id="u.id" class="adm-user-row flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
    <div class="flex min-w-0 flex-1 items-center gap-3.5">
      <Avatar class="adm-user-row__avatar size-11">
        <AvatarFallback :class="['font-medium', u.role === 'admin' ? 'bg-foreground text-background' : '']">{{ initiales(u.email) }}</AvatarFallback>
      </Avatar>
      <div class="min-w-0">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span class="truncate font-medium">{{ nomLisible(u.email) || u.email }}</span>
          <Badge v-if="u.id === store.user?.id" variant="secondary">Vous</Badge>
          <Badge v-if="jamaisConnecte(u)" variant="warning" class="adm-badge adm-badge--warning" title="Cette personne n'a jamais ouvert le lien de son invitation">Jamais connecté</Badge>
        </p>
        <p class="adm-user-row__email mt-0.5 truncate text-sm text-muted-foreground">{{ u.email }}</p>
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
            :aria-label="`Rôle de ${u.email}${NBSP}: ${libelleRole(u)}. Changer le rôle`"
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
    </div>
  </li>
</template>
