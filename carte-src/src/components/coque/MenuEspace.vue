<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowDown01Icon, ArrowUpRight01Icon, DashboardSquare02Icon, HelpCircleIcon, InformationCircleIcon, Login03Icon, Logout03Icon, Tick02Icon,
} from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import VignetteEspace from '@/components/coque/VignetteEspace.vue'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ouvrirPageCompte, useSession } from '@/composables/session.js'
import { lireVoisins } from '@/lib/donnees/espace.js'

/* Le menu de l'espace, sous son nom : passer à un espace voisin (quand
 * l'espace en a), en savoir plus sur Open Projets, et le compte (se
 * connecter, ou rejoindre l'administration). Chaque entrée suit les réglages
 * de l'espace (city, info, login) ; l'administration paraît dès qu'on est
 * connecté, comme sur la carte d'avant. */
const props = defineProps({
  espace: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})

const route = useRoute()
const { session, deconnecter } = useSession()
const ouvert = ref(false)

const voisins = ref([])
watch(ouvert, (o) => {
  if (o && !voisins.value.length && props.espace.voisins.length) {
    lireVoisins(props.espace.voisins).then((v) => { voisins.value = v }).catch(() => {})
  }
})

const connecte = computed(() => Boolean(session.value))
const reglage = (cle) => props.espace.reglages.has(cle)
const compte = computed(() => connecte.value || reglage('login'))
const vide = computed(() => !props.espace.voisins.length && !reglage('info') && !compte.value)
const adresseVoisin = (ville) => ({ name: 'carte', params: { ville, module: route.params.module || 'carte' } })
</script>

<template>
  <!-- Sans rien à proposer, le nom de l'espace reste un simple titre -->
  <div v-if="vide" class="flex min-w-0 flex-1 items-center gap-3">
    <VignetteEspace :espace="espace" :compact="compact" />
  </div>

  <!-- Le bouton se nomme par ce qu'il montre (le nom de l'espace), que reka-ui dit menu -->
  <DropdownMenu v-else v-model:open="ouvert">
    <DropdownMenuTrigger
      class="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-1 pr-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <VignetteEspace :espace="espace" :compact="compact" />
      <Icone
        :icone="ArrowDown01Icon"
        class="size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-sortie group-data-[state=open]:rotate-180 print:hidden"
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" :side-offset="10" class="w-72">
      <template v-if="espace.voisins.length">
        <DropdownMenuLabel class="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">Changer d'espace</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem v-for="v in voisins" :key="v.ville" as-child>
            <RouterLink :to="adresseVoisin(v.ville)">
              <span
                class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white text-[0.625rem] font-semibold"
                :style="v.logo ? {} : { backgroundColor: v.couleur, color: '#fff' }"
                aria-hidden="true"
              >
                <img v-if="v.logo" :src="v.logo" alt="" class="size-full object-contain p-0.5" />
                <template v-else>{{ v.nom.slice(0, 2).toUpperCase() }}</template>
              </span>
              <span class="min-w-0 flex-1 truncate">{{ v.nom }}</span>
              <Icone v-if="v.ville === espace.ville" :icone="Tick02Icon" />
            </RouterLink>
          </DropdownMenuItem>
          <p v-if="!voisins.length" class="px-3 py-2 text-sm text-muted-foreground">Chargement des espaces…</p>
        </DropdownMenuGroup>
        <DropdownMenuSeparator v-if="reglage('info') || compte" />
      </template>

      <DropdownMenuItem v-if="reglage('info')" as="a" href="/" target="_blank" rel="noopener">
        <Icone :icone="InformationCircleIcon" />
        <span class="flex-1">Découvrir Open Projets</span>
        <Icone :icone="ArrowUpRight01Icon" class="opacity-60" />
      </DropdownMenuItem>

      <template v-if="compte">
        <DropdownMenuSeparator v-if="reglage('info')" />
        <template v-if="connecte">
          <DropdownMenuLabel class="truncate px-3 pt-2 pb-1 text-xs font-normal text-muted-foreground" data-op-mask>
            {{ session.user.email }}
          </DropdownMenuLabel>
          <DropdownMenuItem @select="ouvrirPageCompte('/admin/')">
            <Icone :icone="DashboardSquare02Icon" />
            Administration
          </DropdownMenuItem>
          <DropdownMenuItem as="a" href="/aide" target="_blank" rel="noopener">
            <Icone :icone="HelpCircleIcon" />
            <span class="flex-1">Centre d'aide</span>
            <Icone :icone="ArrowUpRight01Icon" class="opacity-60" />
          </DropdownMenuItem>
          <DropdownMenuItem @select="deconnecter">
            <Icone :icone="Logout03Icon" />
            Se déconnecter
          </DropdownMenuItem>
        </template>
        <DropdownMenuItem v-else @select="ouvrirPageCompte('/login')">
          <Icone :icone="Login03Icon" />
          Se connecter
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
