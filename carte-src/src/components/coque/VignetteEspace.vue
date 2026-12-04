<script setup>
import { computed } from 'vue'
import { useTheme } from '@/composables/theme.js'
import { initialesNom } from '@admin/texte.js'

/* L'espace en un coup d'œil : son logo (celui du thème), sinon ses initiales
 * sur sa couleur, la seule place où elle paraît, et son nom. */
const props = defineProps({
  espace: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})

const { theme } = useTheme()
const logo = computed(() => (theme.value === 'dark' ? props.espace.logoSombre : props.espace.logo))
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <img v-if="logo" :src="logo" alt="" class="w-auto shrink-0 object-contain object-left" :class="compact ? 'h-8 max-w-20' : 'h-9 max-w-28'" />
    <span
      v-else
      class="flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white"
      :style="{ backgroundColor: espace.couleur }"
      aria-hidden="true"
    >{{ initialesNom(espace.nom) }}</span>
    <span class="min-w-0">
      <span class="block truncate font-heading text-[0.9375rem] leading-tight font-semibold tracking-tight">{{ espace.nom }}</span>
      <span v-if="!compact" class="block truncate text-xs text-muted-foreground">Les projets de votre territoire</span>
    </span>
  </span>
</template>
