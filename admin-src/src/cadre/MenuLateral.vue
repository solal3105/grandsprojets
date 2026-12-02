<script setup>
import { computed, inject } from 'vue'
import { ArrowUpRight, Map } from 'lucide-vue-next'
import { suivreLien } from '@console/lib/navigation.js'
import ChoixEspace from './ChoixEspace.vue'
import MenuCompte from './MenuCompte.vue'
import { boutonMenu } from './bouton-menu.js'
import { groupesVisibles } from './sections.js'

/* Le contenu du menu latéral, le même sur ordinateur et dans le panneau du
 * téléphone : la marque, l'espace, les pages, la carte publique et le compte. */
const props = defineProps({
  section: { type: String, default: '' },
  marque: { type: Object, default: () => ({}) },
  // Change à chaque changement de compte ou d'espace, pour relire les droits
  version: { type: Number, default: 0 },
})
const emit = defineEmits(['naviguer', 'espace'])
// Servi par le site, hors du paquet de l'administration
const LOGO = '/img/logos/icon-192.png'
const { store, router } = inject('contexte')

const groupes = computed(() => (props.version, groupesVisibles(store)))
const actif = (section) => props.section === section || (section === 'contributions' && props.section === 'categories')
const carte = computed(() => (store.city ? `/ville/${encodeURIComponent(store.city)}/carte` : '/'))

function ouvrir(evenement, section) {
  suivreLien(evenement, `/admin/${section}/`, router)
  emit('naviguer')
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
    <div class="flex flex-col gap-2 p-2">
      <a href="/" class="flex items-center gap-2 rounded-md px-2 py-1.5 outline-none ring-sidebar-ring focus-visible:ring-2" aria-label="Open Projets, retour au site">
        <img :src="LOGO" alt="" class="size-7 shrink-0" />
        <span class="grid leading-tight">
          <span class="text-sm font-semibold tracking-tight">Open Projets</span>
          <span class="text-xs text-sidebar-foreground/70">Administration</span>
        </span>
      </a>
      <ChoixEspace :nom="marque.nom" :logo="marque.logo" @change="emit('espace', $event)" />
    </div>

    <nav class="min-h-0 flex-1 overflow-y-auto" aria-label="Pages de l'administration">
      <div v-for="g in groupes" :key="g.titre" class="flex w-full min-w-0 flex-col p-2">
        <p class="flex h-8 shrink-0 items-center px-2 text-xs font-medium text-sidebar-foreground/70">{{ g.titre }}</p>
        <ul class="flex w-full min-w-0 flex-col gap-1">
          <li v-for="p in g.pages" :key="p.section">
            <a
              :href="`/admin/${p.section}/`"
              :class="boutonMenu()"
              :data-active="actif(p.section)"
              :aria-current="actif(p.section) ? 'page' : undefined"
              :data-section="p.section"
              @click="ouvrir($event, p.section)"
            >
              <component :is="p.icone" :class="p.teinte" />
              <span>{{ p.libelle }}</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>

    <div class="flex flex-col gap-1 border-t border-sidebar-border p-2">
      <a :href="carte" target="_blank" rel="noopener" :class="boutonMenu()">
        <Map />
        <span class="flex-1">Voir la carte publique</span>
        <ArrowUpRight class="text-sidebar-foreground/60" />
      </a>
      <MenuCompte />
    </div>
  </div>
</template>
