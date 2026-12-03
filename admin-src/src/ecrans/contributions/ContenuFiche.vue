<script setup>
import { computed } from 'vue'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { Progress } from '@/components/ui/progress'
import Icone from '@/components/Icone.vue'

/* Ce que contient la fiche publique d'un projet : une jauge, puis chaque
 * élément, coché quand il est rempli, en pointillés orange quand il manque
 * et qu'il est obligatoire. Un clic sur un élément mène à sa partie du
 * formulaire (`aller`) ; sans `cliquable`, la liste se lit seulement. */
const props = defineProps({
  // [{ cle, libelle, ok, requis, section }]
  reperes: { type: Array, required: true },
  cliquable: { type: Boolean, default: true },
})
const emit = defineEmits(['aller'])
const remplis = computed(() => props.reperes.filter((r) => r.ok).length)
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between gap-3">
      <h3 class="text-sm font-medium">La fiche du projet</h3>
      <span class="text-xs text-muted-foreground tabular-nums">{{ remplis }} sur {{ reperes.length }}</span>
    </div>
    <Progress :model-value="(remplis / reperes.length) * 100" class="mt-2.5 h-1.5" :aria-label="`${remplis} éléments remplis sur ${reperes.length}`" />
    <ul class="-mx-2 mt-3 space-y-0.5" aria-label="Contenu de la fiche">
      <li v-for="r in reperes" :key="r.cle">
        <component
          :is="cliquable ? 'button' : 'div'"
          :type="cliquable ? 'button' : undefined"
          :data-repere="r.cle"
          :class="['flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm', cliquable ? 'transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30' : '']"
          @click="cliquable && emit('aller', r)"
        >
          <span
            :class="['flex size-[1.125rem] shrink-0 items-center justify-center rounded-full transition-colors',
                     r.ok ? 'bg-success text-background' : r.requis ? 'border-[1.5px] border-dashed border-warning' : 'border-[1.5px] border-dashed border-muted-foreground/40']"
            aria-hidden="true"
          >
            <Icone v-if="r.ok" :icone="Tick02Icon" class="size-3" />
          </span>
          <span :class="r.ok ? '' : 'text-muted-foreground'">{{ r.libelle }}</span>
          <span v-if="r.requis && !r.ok" class="ml-auto text-xs font-medium text-warning">À remplir</span>
          <span v-else-if="!r.ok && cliquable" class="ml-auto text-xs font-medium text-muted-foreground">Ajouter</span>
          <span class="sr-only">{{ r.ok ? ', rempli' : r.requis ? ', obligatoire' : ', facultatif' }}</span>
        </component>
      </li>
    </ul>
  </div>
</template>
