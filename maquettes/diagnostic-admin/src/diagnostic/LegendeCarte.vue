<script setup>
import { nombre } from '@/lib/reponse.js'

/* La légende de la carte : une ligne par couche au premier plan, avec son
 * nombre d'objets. Un clic masque ou rétablit la couche. Les accidents
 * détaillent leurs gravités. */
defineProps({
  lignes: { type: Array, required: true }, // { id, libelle, total, couleur, gravites, masquee, forme }
})
const emit = defineEmits(['basculer'])
</script>

<template>
  <div class="w-72 max-w-[calc(100%-1.5rem)] rounded-3xl bg-background/95 p-1.5 text-sm shadow-md ring-1 ring-foreground/5 backdrop-blur-xl">
    <ul class="flex flex-col">
      <li v-for="l in lignes" :key="l.id">
        <button
          type="button"
          class="flex w-full items-start gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          :aria-pressed="!l.masquee"
          @click="emit('basculer', l.id)"
        >
          <span class="mt-1 flex shrink-0 items-center" aria-hidden="true">
            <span v-if="l.gravites" class="flex -space-x-1">
              <span v-for="[g, c] in l.gravites" :key="g" class="size-2.5 rounded-full ring-2 ring-background" :style="{ background: c }" />
            </span>
            <span v-else class="size-2.5 ring-2 ring-background" :class="l.forme === 'carre' ? 'rounded-[3px]' : 'rounded-full'" :style="{ background: l.couleur }" />
          </span>
          <span class="min-w-0 flex-1" :class="l.masquee && 'text-muted-foreground line-through decoration-muted-foreground/50'">
            <span class="block leading-snug">{{ l.libelle }}</span>
            <span v-if="l.gravites && !l.masquee" class="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
              <span v-for="[g, c] in l.gravites" :key="g" class="inline-flex items-center gap-1">
                <span class="size-1.5 rounded-full" :style="{ background: c }" />{{ g }}
              </span>
            </span>
          </span>
          <span class="shrink-0 pt-px text-xs font-medium tabular-nums text-muted-foreground">{{ nombre(l.total) }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
