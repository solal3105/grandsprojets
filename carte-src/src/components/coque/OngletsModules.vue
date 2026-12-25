<script setup>
import { Motion } from 'motion-v'
import IconeModule from '@/components/IconeModule.vue'

/* Les modules de l'espace (Carte, Travaux, Signalement), dans l'ordre et sous
 * les noms que la collectivité a réglés. L'onglet ouvert porte la couleur de
 * son module : elle dit où l'on est, jamais ce qu'on peut faire. Chaque onglet
 * prend la largeur de son nom, puis sa part de la place qui reste : sur un
 * petit écran, un nom long n'est pas coupé pour laisser la même place aux
 * courts. */
defineProps({
  ville: { type: String, required: true },
  modules: { type: Array, required: true },
  actif: { type: String, required: true },
})

// Les teintes écrites en entier, pour que Tailwind les trouve
const TEINTES = { carte: 'text-mod-carte', travaux: 'text-mod-travaux', participer: 'text-mod-participer' }
</script>

<template>
  <nav aria-label="Modules de la carte" class="flex gap-1 rounded-full bg-foreground/[0.06] p-1 print:hidden">
    <RouterLink
      v-for="m in modules"
      :key="m.cle"
      v-slot="{ href, navigate }"
      :to="{ name: 'carte', params: { ville, module: m.cle } }"
      custom
    >
      <a
        :href="href"
        :aria-current="m.cle === actif ? 'page' : undefined"
        class="relative flex h-9 min-w-0 flex-auto items-center justify-center gap-1.5 rounded-full px-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 aria-[current=page]:text-foreground"
        @click="navigate"
      >
        <Motion
          v-if="m.cle === actif"
          layout-id="onglet-module"
          class="absolute inset-0 rounded-full bg-background shadow-[0_1px_3px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.03)] dark:bg-white/12"
          :transition="{ type: 'spring', bounce: 0.2, duration: 0.5 }"
        />
        <IconeModule v-if="m.gamme" :module="m.cle" class="relative size-[1.125rem]" />
        <i v-else :class="[m.icone, 'relative text-[0.78rem]', m.cle === actif && TEINTES[m.cle]]" aria-hidden="true" />
        <span class="relative truncate">{{ m.nom }}</span>
      </a>
    </RouterLink>
  </nav>
</template>
