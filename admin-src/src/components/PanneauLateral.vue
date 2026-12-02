<script setup>
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@console/components/ui/sheet'
import { cn } from '@console/lib/utils.js'

/* Un panneau qui glisse depuis la droite (Sheet de shadcn-vue) : la fiche d'un
 * projet, une catégorie à régler, l'assistant de rédaction. Un titre, une
 * phrase facultative, un corps qui défile seul et un pied pour les actions.
 * Échap et le fond le referment, le focus y reste tant qu'il est ouvert. */
defineOptions({ inheritAttrs: false })
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  titre: { type: String, required: true },
  sousTitre: { type: String, default: '' },
  large: { type: Boolean, default: false },
})
</script>

<template>
  <Sheet v-model:open="ouvert">
    <SheetContent
      v-bind="$attrs"
      side="right"
      :aria-describedby="props.sousTitre ? undefined : null"
      :class="cn('w-full gap-0 p-0', props.large ? 'sm:max-w-[640px]' : 'sm:max-w-[520px]')"
    >
      <div class="border-b px-5 py-4 pr-12 sm:px-6">
        <SheetTitle class="text-balance leading-tight">{{ props.titre }}</SheetTitle>
        <SheetDescription v-if="props.sousTitre" class="mt-1">{{ props.sousTitre }}</SheetDescription>
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"><slot /></div>
      <div v-if="$slots.pied" class="flex flex-wrap items-center gap-2 border-t px-5 py-3 sm:px-6">
        <slot name="pied" />
      </div>
    </SheetContent>
  </Sheet>
</template>
