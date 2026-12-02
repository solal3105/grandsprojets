<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { ListboxContent, ListboxFilter, ListboxItem, ListboxItemIndicator, ListboxRoot } from 'reka-ui'
import { Building2, Check, ChevronsUpDown, Search } from 'lucide-vue-next'
import { Popover, PopoverContent, PopoverTrigger } from '@console/components/ui/popover'
import { comparable } from '@console/lib/texte.js'
import { boutonMenu } from './bouton-menu.js'

/* L'espace sur lequel on travaille : son nom, et la liste des autres espaces du
 * compte pour en changer. Au-delà de quelques espaces, un champ les filtre. */
const props = defineProps({
  nom: { type: String, default: '' },
  logo: { type: String, default: '' },
})
const emit = defineEmits(['change'])
const { store, api } = inject('contexte')

const espaces = ref([])
const ouvert = ref(false)
const filtre = ref('')
const ville = ref(store.city)

const nomAffiche = computed(() => props.nom || espaces.value.find((e) => e.value === ville.value)?.label || ville.value || 'Aucun espace')
const plusieurs = computed(() => espaces.value.length > 1)
const visibles = computed(() => {
  const q = comparable(filtre.value.trim())
  return q ? espaces.value.filter((e) => comparable(`${e.label} ${e.value}`).includes(q)) : espaces.value
})

async function charger() {
  let liste = []
  try { liste = await api.getAvailableCities() } catch (e) { console.warn('[administration] espaces', e) }
  // Un contributeur ne lit pas la liste des espaces : on lui montre ceux de son compte
  if (!liste.length) liste = store.villes.filter((v) => v !== 'global').map((v) => ({ value: v, label: v }))
  espaces.value = liste
}

function choisir(code) {
  ouvert.value = false
  filtre.value = ''
  if (!code || code === store.city) return
  emit('change', code)
}

let desabonner = null
onMounted(() => {
  charger()
  desabonner = store.subscribe(() => { ville.value = store.city })
})
onBeforeUnmount(() => desabonner?.())
</script>

<template>
  <Popover v-if="plusieurs" v-model:open="ouvert">
    <PopoverTrigger :class="boutonMenu({ taille: 'lg' })" aria-label="Changer d'espace">
      <div class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg" :class="logo ? 'border bg-white p-0.5' : 'bg-sidebar-primary text-sidebar-primary-foreground'">
        <img v-if="logo" :src="logo" alt="" class="size-full object-contain" />
        <Building2 v-else class="size-4" />
      </div>
      <div class="grid min-w-0 flex-1 text-left leading-tight">
        <span class="truncate font-semibold">{{ nomAffiche }}</span>
        <span class="truncate text-xs text-sidebar-foreground/70">Changer d'espace</span>
      </div>
      <ChevronsUpDown class="ml-auto" />
    </PopoverTrigger>
    <PopoverContent align="start" :side-offset="6" class="w-[--reka-popover-trigger-width] min-w-60 p-0">
      <ListboxRoot :model-value="ville" highlight-on-hover @update:model-value="choisir">
        <div v-if="espaces.length > 6" class="flex items-center gap-2 border-b px-3">
          <Search class="size-4 shrink-0 opacity-50" />
          <ListboxFilter
            v-model="filtre"
            auto-focus
            placeholder="Chercher un espace"
            aria-label="Chercher un espace"
            class="flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <p class="px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">Espaces</p>
        <ListboxContent class="max-h-72 overflow-y-auto p-1">
          <ListboxItem
            v-for="e in visibles"
            :key="e.value"
            :value="e.value"
            class="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
          >
            <span class="truncate">{{ e.label }}</span>
            <ListboxItemIndicator class="ml-auto"><Check class="size-4" /></ListboxItemIndicator>
          </ListboxItem>
          <p v-if="!visibles.length" class="px-2 py-6 text-center text-sm text-muted-foreground">Aucun espace ne porte ce nom.</p>
        </ListboxContent>
      </ListboxRoot>
    </PopoverContent>
  </Popover>
  <div v-else :class="boutonMenu({ taille: 'lg' })" class="hover:bg-transparent">
    <div class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg" :class="logo ? 'border bg-white p-0.5' : 'bg-sidebar-primary text-sidebar-primary-foreground'">
      <img v-if="logo" :src="logo" alt="" class="size-full object-contain" />
      <Building2 v-else class="size-4" />
    </div>
    <div class="grid min-w-0 flex-1 text-left leading-tight">
      <span class="truncate font-semibold">{{ nomAffiche }}</span>
      <span class="truncate text-xs text-sidebar-foreground/70">Espace</span>
    </div>
  </div>
</template>
