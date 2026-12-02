<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { boutonIcone } from './classes.js'

/* Un panneau qui glisse depuis la droite, au-dessus de l'écran et du menu de
 * l'administration, sous ses messages : la fiche d'un projet, une catégorie à
 * régler, l'assistant de rédaction. Échap et le fond
 * le referment, le focus y entre à l'ouverture et revient d'où il venait.
 * Écrit à la main plutôt que pris à reka-ui : ses couches détectent les clics
 * « à l'extérieur » par le document, qui ne voit pas l'intérieur d'une ombre. */
defineOptions({ inheritAttrs: false })
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  titre: { type: String, required: true },
  sousTitre: { type: String, default: '' },
  large: { type: Boolean, default: false },
})
const panneau = ref(null)
let precedent = null

function fermer() { ouvert.value = false }
function touche(e) {
  if (e.key === 'Escape') { e.stopPropagation(); fermer() }
  if (e.key === 'Tab') garderFocus(e)
}
// Le focus tourne dans le panneau tant qu'il est ouvert
function garderFocus(e) {
  const elements = [...panneau.value.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]')]
    .filter((el) => el.offsetParent !== null)
  if (!elements.length) return
  const actif = panneau.value.getRootNode().activeElement
  const premier = elements[0]; const dernier = elements.at(-1)
  if (e.shiftKey && actif === premier) { e.preventDefault(); dernier.focus() }
  else if (!e.shiftKey && actif === dernier) { e.preventDefault(); premier.focus() }
}

watch(ouvert, async (v) => {
  if (v) {
    precedent = panneau.value?.getRootNode().activeElement || null
    document.body.style.overflow = 'hidden'
    await nextTick()
    panneau.value?.focus()
  } else {
    document.body.style.overflow = ''
    precedent?.focus?.()
  }
}, { immediate: true })
onBeforeUnmount(() => { document.body.style.overflow = '' })
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-200 ease-out" enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-150 ease-in" leave-to-class="opacity-0"
  >
    <div v-if="ouvert" class="fixed inset-0 z-[270] bg-black/30 dark:bg-black/60" aria-hidden="true" @click="fermer" />
  </Transition>
  <Transition
    enter-active-class="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" enter-from-class="translate-x-full"
    leave-active-class="transition-transform duration-200 ease-in motion-reduce:transition-none" leave-to-class="translate-x-full"
  >
    <section
      v-if="ouvert"
      ref="panneau"
      v-bind="$attrs"
      role="dialog"
      aria-modal="true"
      :aria-label="props.titre"
      tabindex="-1"
      :class="['fixed inset-y-0 right-0 z-[271] flex w-full flex-col bg-white shadow-flottant outline-none dark:bg-nuit-carte dark:shadow-sombre sm:border-l sm:border-line dark:sm:border-white/10', props.large ? 'sm:max-w-[640px]' : 'sm:max-w-[520px]']"
      @keydown="touche"
    >
      <header class="flex items-start justify-between gap-4 border-b border-line px-5 py-4 dark:border-white/[0.08] sm:px-6">
        <div class="min-w-0">
          <h2 class="text-balance font-heading text-[20px] font-semibold leading-tight tracking-titre text-ink dark:text-white">{{ props.titre }}</h2>
          <p v-if="props.sousTitre" class="mt-1 text-[13px] text-ink-muted dark:text-white/60">{{ props.sousTitre }}</p>
        </div>
        <button type="button" :class="[boutonIcone, '-mr-2 -mt-0.5']" aria-label="Fermer" @click="fermer">
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"><slot /></div>
      <footer v-if="$slots.pied" class="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3.5 dark:border-white/[0.08] sm:px-6">
        <slot name="pied" />
      </footer>
    </section>
  </Transition>
</template>
