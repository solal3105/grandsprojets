<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Tick02Icon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import Icone from '@/components/Icone.vue'
import { initialesNom } from '@/lib/texte.js'
import { texteSur } from '@/lib/couleur.js'

/* L'espace sur lequel on travaille : son nom, sa vignette (son logo, ou ses
 * initiales sur sa couleur, seule place de la couleur d'un espace dans
 * l'administration), et la liste des autres espaces du compte pour en changer. Au-delà de quelques espaces, un champ les filtre. La
 * liste se relit quand une ville est créée ou supprimée (adm:espaces) et quand
 * un espace change de nom (adm:marque). */
const props = defineProps({
  nom: { type: String, default: '' },
  logo: { type: String, default: '' },
  sombre: { type: Boolean, default: false }, // le logo est celui fait pour fond sombre
  couleur: { type: String, default: '' }, // #rrggbb, la couleur de l'espace
})
const emit = defineEmits(['change'])
const { store, api } = inject('contexte')
const { state, isMobile } = useSidebar()
const replie = computed(() => state.value === 'collapsed' && !isMobile.value)

const espaces = ref([])
const ouvert = ref(false)
const ville = computed(() => store.city)
const logoLisible = ref(true)
// Le logo du nouvel espace a sa chance, même si celui d'avant ne s'affichait pas
watch(ville, () => { logoLisible.value = true })

const nomAffiche = computed(() => props.nom || espaces.value.find((e) => e.value === ville.value)?.label || ville.value || 'Aucun espace')
const plusieurs = computed(() => espaces.value.length > 1)
const teinte = computed(() => (props.couleur ? { backgroundColor: props.couleur, color: texteSur(props.couleur) } : null))

async function charger() {
  let liste = []
  try { liste = await api.getAvailableCities() } catch (e) { console.warn('[administration] espaces', e) }
  // Un contributeur ne lit pas la liste des espaces : on lui montre ceux de son compte
  if (!liste.length) liste = store.villes.filter((v) => v !== 'global').map((v) => ({ value: v, label: v }))
  espaces.value = liste
}

function choisir(code) {
  ouvert.value = false
  if (code && code !== store.city) emit('change', code)
}

onMounted(() => {
  charger()
  document.addEventListener('adm:espaces', charger)
  document.addEventListener('adm:marque', charger)
})
onBeforeUnmount(() => {
  document.removeEventListener('adm:espaces', charger)
  document.removeEventListener('adm:marque', charger)
})
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <Popover v-model:open="ouvert">
        <PopoverTrigger as-child :disabled="!plusieurs">
          <SidebarMenuButton
            size="lg"
            variant="outline"
            class="h-14 gap-3 px-2.5 data-[state=open]:bg-sidebar-accent disabled:opacity-100 group-data-[collapsible=icon]:shadow-none!"
            :aria-label="plusieurs ? `Espace ${nomAffiche}. Changer d'espace` : `Espace ${nomAffiche}`"
          >
            <span
              id="adm-espace-vignette"
              :class="['flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-semibold group-data-[collapsible=icon]:size-8', logo && logoLisible ? [sombre ? 'bg-zinc-900' : 'bg-white', 'p-1 ring-1 ring-foreground/10'] : !teinte && 'bg-sidebar-primary text-sidebar-primary-foreground']"
              :style="logo && logoLisible ? null : teinte"
            >
              <img v-if="logo && logoLisible" :src="logo" alt="" class="size-full object-contain" @error="logoLisible = false">
              <template v-else>{{ initialesNom(nomAffiche) }}</template>
            </span>
            <span class="grid min-w-0 flex-1 leading-tight">
              <span class="text-xs text-sidebar-foreground/60">Espace</span>
              <span class="truncate font-medium">{{ nomAffiche }}</span>
            </span>
            <Icone v-if="plusieurs" :icone="UnfoldMoreIcon" class="ml-auto text-sidebar-foreground/60" />
          </SidebarMenuButton>
        </PopoverTrigger>
        <PopoverContent :side="replie ? 'right' : 'bottom'" align="start" :side-offset="replie ? 12 : 6" class="w-(--reka-popover-trigger-width) min-w-64 p-0">
          <Command :model-value="ville" @update:model-value="choisir">
            <CommandInput v-if="espaces.length > 6" placeholder="Chercher un espace" aria-label="Chercher un espace" />
            <CommandList>
              <CommandEmpty>Aucun espace ne porte ce nom.</CommandEmpty>
              <CommandGroup heading="Vos espaces">
                <CommandItem v-for="e in espaces" :key="e.value" :value="e.value" class="[&>svg:last-child]:hidden">
                  <span class="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-[0.65rem] font-semibold text-muted-foreground">{{ initialesNom(e.label) }}</span>
                  <span class="truncate">{{ e.label }}</span>
                  <Icone v-if="e.value === ville" :icone="Tick02Icon" class="ml-auto" />
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
