<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ChevronsUpDown, ExternalLink, HardHat, LogOut, Map as MapIcon, Megaphone, Menu, Moon, Palette,
  PenLine, ScanSearch, Sun, Tags, Users, X,
} from 'lucide-vue-next'
import LogoSvg from '@/components/LogoSvg.vue'
import { VILLE } from './donnees.js'

/* La coque de la console : la barre latérale (structure, sections, compte)
 * sur ordinateur, une barre et un tiroir sur téléphone. Chaque section d'un
 * module porte la couleur de ce module, comme sur le site. */
const theme = defineModel('theme', { type: String, default: 'light' })
const route = useRoute()
const tiroir = ref(false)
watch(() => route.fullPath, () => { tiroir.value = false })

const groupes = [
  {
    titre: 'Publier',
    liens: [
      { to: '/contributions', libelle: 'Contributions', icone: PenLine, ton: 'bg-mod-carte-soft text-mod-carte dark:bg-white/[0.06]' },
      { to: '/travaux', libelle: 'Travaux', icone: HardHat, ton: 'bg-mod-travaux-soft text-mod-travaux dark:bg-white/[0.06]' },
      { to: '/signalement', libelle: 'Signalement', icone: Megaphone, ton: 'bg-mod-participer-soft text-mod-participer dark:bg-white/[0.06]', badge: 2 },
      { to: '/diagnostic', libelle: 'Diagnostic terrain', icone: ScanSearch, ton: 'bg-mod-diagnostic-soft text-mod-diagnostic dark:bg-white/[0.06]' },
    ],
  },
  {
    titre: 'Régler',
    liens: [
      { to: '/categories', libelle: 'Catégories', icone: Tags, ton: 'bg-paper text-ink-soft dark:bg-white/[0.06] dark:text-white/80' },
      { to: '/utilisateurs', libelle: 'Utilisateurs', icone: Users, ton: 'bg-paper text-ink-soft dark:bg-white/[0.06] dark:text-white/80' },
      { to: '/structure', libelle: 'Structure', icone: Palette, ton: 'bg-paper text-ink-soft dark:bg-white/[0.06] dark:text-white/80' },
    ],
  },
]
const actif = (to) => route.path.startsWith(to)
const sombre = computed(() => theme.value === 'dark')
</script>

<template>
  <!-- Le thème se pose sur un parent : la variante dark: de Tailwind lit l'attribut d'un ancêtre. -->
  <div :data-theme="theme" :style="{ colorScheme: sombre ? 'dark' : 'light' }">
  <div class="min-h-screen bg-paper font-body text-ink antialiased dark:bg-nuit dark:text-white">
    <!-- Barre du téléphone -->
    <div class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/85 px-4 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-nuit/85">
      <LogoSvg :width="92" :height="36" class="dark:brightness-0 dark:invert" />
      <button type="button" class="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06]" :aria-expanded="tiroir" aria-label="Ouvrir le menu" @click="tiroir = !tiroir">
        <X v-if="tiroir" class="h-5 w-5" aria-hidden="true" />
        <Menu v-else class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>

    <!-- Barre latérale -->
    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-line bg-white transition-transform duration-300 dark:border-white/10 dark:bg-nuit-carte lg:translate-x-0"
      :class="tiroir ? 'translate-x-0 shadow-flottant' : '-translate-x-full'"
    >
      <div class="px-5 pb-4 pt-6">
        <LogoSvg :width="104" :height="40" class="hidden lg:block dark:brightness-0 dark:invert" />
        <button type="button" class="mt-0 flex w-full items-center gap-3 rounded-2xl border border-line bg-paper p-2.5 text-left transition-colors hover:border-black/15 dark:border-white/10 dark:bg-white/[0.04] lg:mt-6">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink font-heading text-[13px] font-semibold text-white dark:bg-white dark:text-ink">VE</span>
          <span class="min-w-0 flex-1">
            <span class="block text-[11px] font-medium text-ink-muted dark:text-white/55">Structure</span>
            <span class="block truncate text-[14px] font-medium">{{ VILLE }}</span>
          </span>
          <ChevronsUpDown class="h-4 w-4 text-ink-muted dark:text-white/55" aria-hidden="true" />
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto px-3" aria-label="Sections de la console">
        <div v-for="g in groupes" :key="g.titre" class="mt-3">
          <p class="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted dark:text-white/45">{{ g.titre }}</p>
          <router-link
            v-for="l in g.liens"
            :key="l.to"
            :to="l.to"
            class="group flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14px] transition-colors"
            :class="[
              actif(l.to) ? 'bg-paper font-medium text-ink ring-1 ring-inset ring-line dark:bg-white/[0.07] dark:text-white dark:ring-white/10' : 'text-ink-soft hover:bg-paper hover:text-ink dark:text-white/70 dark:hover:bg-white/[0.05] dark:hover:text-white',
            ]"
          >
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="l.ton">
              <component :is="l.icone" class="h-4 w-4" aria-hidden="true" />
            </span>
            <span class="flex-1">{{ l.libelle }}</span>
            <span v-if="l.badge" class="flex h-5 min-w-5 items-center justify-center rounded-full bg-mod-participer px-1.5 text-[11px] font-semibold text-white">{{ l.badge }}</span>
          </router-link>
        </div>
      </nav>

      <div class="space-y-2 p-3">
        <a href="#" class="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-[13px] text-ink-soft transition-colors hover:border-black/15 hover:text-ink dark:border-white/10 dark:text-white/70 dark:hover:text-white">
          <MapIcon class="h-4 w-4" aria-hidden="true" />
          <span class="flex-1">Voir la carte publique</span>
          <ExternalLink class="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
        </a>
        <div class="flex items-center gap-3 rounded-xl px-2 py-2">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper font-heading text-[13px] font-semibold text-ink-soft ring-1 ring-inset ring-line dark:bg-white/[0.06] dark:text-white/80 dark:ring-white/10">CD</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-[13px] font-medium" title="camille.durand@ville-exemple.fr">camille.durand@ville-exemple.fr</span>
            <span class="block text-[12px] text-ink-muted dark:text-white/55">Admin</span>
          </span>
          <button type="button" class="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-black/[0.04] hover:text-ink dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-white" :aria-label="sombre ? 'Passer en thème clair' : 'Passer en thème sombre'" @click="theme = sombre ? 'light' : 'dark'">
            <Sun v-if="sombre" class="h-4 w-4" aria-hidden="true" />
            <Moon v-else class="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" class="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-black/[0.04] hover:text-ink dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-white" aria-label="Se déconnecter">
            <LogOut class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
    <div v-if="tiroir" class="fixed inset-0 z-30 bg-black/20 backdrop-blur-[2px] lg:hidden" @click="tiroir = false" />

    <main class="overflow-x-clip px-4 pb-20 pt-8 sm:px-8 lg:ml-[272px] lg:px-12 lg:pt-12">
      <slot />
    </main>
  </div>
  </div>
</template>
