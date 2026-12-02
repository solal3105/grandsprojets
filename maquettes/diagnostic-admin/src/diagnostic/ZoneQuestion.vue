<script setup>
import { computed, nextTick, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Add01Icon, ArrowUp02Icon, Attachment01Icon, Database01Icon, PolygonIcon, SquareStopIcon } from '@hugeicons/core-free-icons'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'

/* La zone où l'on pose sa question. Le « + » ajoute ce que l'assistant ne
 * devine pas seul : une zone tracée sur la carte, un fichier, une couche. */
const props = defineProps({
  occupe: { type: Boolean, default: false },
  grande: { type: Boolean, default: false },
  invite: { type: String, default: 'Posez une question sur le territoire' },
})
const emit = defineEmits(['envoyer', 'arreter', 'outil'])
const question = defineModel({ type: String, default: '' })
const champ = ref(null)
const vide = computed(() => !question.value.trim())

function envoyer() {
  if (props.occupe || vide.value) return
  emit('envoyer', question.value.trim())
}
function touche(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoyer() }
}
async function focaliser() {
  await nextTick()
  champ.value?.$el?.focus?.()
}
defineExpose({ focaliser })
</script>

<template>
  <InputGroup class="rounded-[1.75rem] bg-card shadow-md ring-1 ring-foreground/5 dark:bg-card">
    <label for="question-diagnostic" class="sr-only">Votre question</label>
    <InputGroupTextarea
      id="question-diagnostic" ref="champ" v-model="question" :placeholder="invite" rows="1"
      class="max-h-48 px-5 pt-4 text-[15px] leading-6" :class="grande ? 'min-h-24' : 'min-h-14'" @keydown="touche"
    />
    <InputGroupAddon align="block-end" class="gap-1 px-3 pb-3">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <InputGroupButton size="icon-sm" variant="outline" class="rounded-full" aria-label="Ajouter à la question">
            <HugeiconsIcon :icon="Add01Icon" />
          </InputGroupButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" class="w-64">
          <DropdownMenuItem @select="emit('outil', 'zone')"><HugeiconsIcon :icon="PolygonIcon" />Tracer une zone sur la carte</DropdownMenuItem>
          <DropdownMenuItem @select="emit('outil', 'fichier')"><HugeiconsIcon :icon="Attachment01Icon" />Joindre un fichier</DropdownMenuItem>
          <DropdownMenuItem @select="emit('outil', 'donnees')"><HugeiconsIcon :icon="Database01Icon" />Voir les données lues</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span class="ml-auto hidden items-center gap-1 pr-1 text-xs text-muted-foreground sm:flex">
        <Kbd class="text-foreground/75">Entrée</Kbd> pour envoyer
      </span>
      <InputGroupButton
        v-if="occupe" size="icon-sm" variant="secondary" class="ml-auto rounded-full sm:ml-1" aria-label="Arrêter la réponse" @click="emit('arreter')"
      >
        <HugeiconsIcon :icon="SquareStopIcon" />
      </InputGroupButton>
      <InputGroupButton
        v-else size="icon-sm" variant="default" class="ml-auto rounded-full sm:ml-1" :disabled="vide" aria-label="Envoyer la question" @click="envoyer"
      >
        <HugeiconsIcon :icon="ArrowUp02Icon" />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</template>
