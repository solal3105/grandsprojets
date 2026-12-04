<script setup>
import { Motion } from 'motion-v'

/* Les modules de l'espace (Carte, Travaux, Signalement), dans l'ordre et sous
 * les noms que la collectivité a réglés. L'onglet ouvert porte la couleur de
 * son module : elle dit où l'on est, jamais ce qu'on peut faire. */
defineProps({
  ville: { type: String, required: true },
  modules: { type: Array, required: true },
  actif: { type: String, required: true },
})

// Les teintes écrites en entier, pour que Tailwind les trouve
const TEINTES = { carte: 'text-module-carte', travaux: 'text-module-travaux', participer: 'text-module-participer' }
</script>

<template>
  <nav
    aria-label="Modules de la carte"
    class="grid gap-1 rounded-full bg-foreground/[0.06] p-1"
    :style="{ gridTemplateColumns: `repeat(${modules.length}, minmax(0, 1fr))` }"
  >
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
        class="relative flex h-9 min-w-0 items-center justify-center gap-2 rounded-full px-2 text-[0.8125rem] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 aria-[current=page]:text-foreground"
        @click="navigate"
      >
        <Motion
          v-if="m.cle === actif"
          layout-id="onglet-module"
          class="absolute inset-0 rounded-full bg-background shadow-[0_1px_3px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.03)] dark:bg-white/12"
          :transition="{ type: 'spring', bounce: 0.2, duration: 0.5 }"
        />
        <i :class="[m.icone, 'relative text-[0.78rem]', m.cle === actif && TEINTES[m.cle]]" aria-hidden="true" />
        <span class="relative truncate">{{ m.nom }}</span>
      </a>
    </RouterLink>
  </nav>
</template>
