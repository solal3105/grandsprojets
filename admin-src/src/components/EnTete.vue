<script setup>
import { computed, onMounted, useTemplateRef, watchEffect } from 'vue'
import Icone from '@/components/Icone.vue'
import { nommerOnglet, titreParu } from '@/cadre/page-ouverte.js'
import { TEINTES, pageDuModule } from '@/cadre/sections.js'

/* L'en-tête d'une page : son titre et ses actions principales, rien de plus.
 * La page d'un module (`module`) porte son icône à la couleur du module, comme
 * dans le menu : c'est là que la couleur dit où l'on est, pas sur les boutons.
 * Le slot `avant` reçoit un lien de retour au-dessus du titre, le slot
 * `apres` ce qui suit le titre sur la même ligne (l'état d'un projet). Le
 * titre est aussi celui de l'onglet du navigateur, et il reçoit le focus
 * quand on arrive sur la page (cadre/page-ouverte.js). */
const props = defineProps({
  titre: { type: String, required: true },
  module: { type: String, default: '' },
})
const pageModule = computed(() => (props.module ? pageDuModule(props.module) : null))
const h1 = useTemplateRef('h1')
watchEffect(() => nommerOnglet(props.titre))
onMounted(() => titreParu(h1.value))
</script>

<template>
  <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0">
      <slot name="avant" />
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          v-if="pageModule"
          :data-module="module"
          :class="['flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5', TEINTES[module]]"
          aria-hidden="true"
        ><Icone :icone="pageModule.icone" /></span>
        <h1 ref="h1" tabindex="-1" class="font-heading outline-none text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem]">{{ titre }}</h1>
        <slot name="apres" />
      </div>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap items-center gap-2"><slot /></div>
  </header>
</template>
