<script setup>
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils.js'

/* Un panneau qui glisse depuis la droite (Sheet) : une catégorie à régler,
 * l'assistant de rédaction. Un titre, une phrase facultative, un corps qui
 * défile seul et un pied pour les actions. Échap et le fond le referment, le
 * focus y reste tant qu'il est ouvert. */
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
      :class="cn('gap-0 p-0 data-[side=right]:w-full', props.large ? 'data-[side=right]:sm:max-w-[640px]' : 'data-[side=right]:sm:max-w-[520px]')"
    >
      <div class="px-6 pt-6 pb-4 pr-14">
        <SheetTitle class="font-heading text-xl leading-tight font-semibold tracking-tight text-balance">{{ props.titre }}</SheetTitle>
        <SheetDescription v-if="props.sousTitre" class="mt-1.5 text-pretty">{{ props.sousTitre }}</SheetDescription>
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6"><slot /></div>
      <div v-if="$slots.pied" class="flex flex-wrap items-center gap-2 border-t px-6 py-4">
        <slot name="pied" />
      </div>
    </SheetContent>
  </Sheet>
</template>
