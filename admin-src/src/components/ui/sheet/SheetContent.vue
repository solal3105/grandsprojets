<script setup>
import { DialogClose, DialogContent, DialogOverlay, DialogPortal } from 'reka-ui'
import { X } from 'lucide-vue-next'
import { cn } from '@console/lib/utils.js'

/* Un panneau qui glisse d'un bord de l'écran (shadcn-vue « Sheet »). Il passe
 * au-dessus du menu de l'administration, sous ses messages. */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  side: { type: String, default: 'right' },
  class: { type: null, default: undefined },
  fermeture: { type: Boolean, default: true },
})
const COTES = {
  top: 'inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
  bottom: 'inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
  left: 'inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm',
  right: 'inset-y-0 right-0 h-full w-full border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-lg',
}
</script>

<template>
  <DialogPortal>
    <DialogOverlay class="fixed inset-0 z-[270] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <DialogContent
      v-bind="$attrs"
      :class="cn('fixed z-[271] flex flex-col gap-4 bg-background shadow-lg transition ease-in-out focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500', COTES[side], props.class)"
    >
      <slot />
      <DialogClose v-if="fermeture" class="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none">
        <X class="h-4 w-4" />
        <span class="sr-only">Fermer</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
