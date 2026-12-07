<script setup>
import { computed, inject, nextTick, ref } from 'vue'
import {
  Add01Icon, ArrowUp02Icon, Attachment01Icon, Cancel01Icon, CircleIcon, DatabaseIcon, Globe02Icon, Pdf01Icon, Pentagon01Icon, SquareStopIcon,
} from '@hugeicons/core-free-icons'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { ACCEPTES } from './lib/fichiers.js'

/* La zone où l'on pose sa question. Le « + » ajoute ce que l'assistant ne
 * devine pas seul : une zone tracée sur la carte, des fichiers (ils partent
 * avec la question, sans entrer dans les données de l'espace), une note PDF
 * à rédiger, une recherche sur le web. Ce qui est ajouté se lit en pastilles
 * au-dessus de la question, chacune avec sa croix. */
const props = defineProps({
  occupe: { type: Boolean, default: false },
  grande: { type: Boolean, default: false },
  invite: { type: String, default: 'Posez une question sur le territoire' },
  joints: { type: Array, default: () => [] },
  lecture: { type: Number, default: 0 },
})
const emit = defineEmits(['envoyer', 'arreter', 'outil', 'joindre', 'retirer'])
const question = defineModel({ type: String, default: '' })
const note = defineModel('note', { type: Boolean, default: false })
const web = defineModel('web', { type: Boolean, default: false })
// `donnees` : la page a un onglet des données lues (l'administration ; pas l'essai public)
const { zone, donnees } = inject('diagnostic')

const champ = ref(null)
const fichier = ref(null)
const vide = computed(() => !question.value.trim())
const pastilles = computed(() => [
  ...(zone.zone.value ? [{ cle: 'zone', icone: Pentagon01Icon, texte: zone.zone.value.label, retirer: zone.effacer }] : []),
  ...props.joints.map((j) => ({ cle: j.nom, icone: Attachment01Icon, texte: j.nom, detail: j.resume, retirer: () => emit('retirer', j) })),
  ...(note.value ? [{ cle: 'note', icone: Pdf01Icon, texte: 'Note PDF', retirer: () => { note.value = false } }] : []),
  ...(web.value ? [{ cle: 'web', icone: Globe02Icon, texte: 'Recherche sur le web', retirer: () => { web.value = false } }] : []),
])

function envoyer() {
  if (props.occupe || vide.value || props.lecture) return
  emit('envoyer', question.value.trim())
}
function touche(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoyer() }
}
function choisirFichiers(e) {
  emit('joindre', [...(e.target.files || [])])
  e.target.value = ''
}
async function focaliser() {
  await nextTick()
  champ.value?.$el?.focus?.()
}
defineExpose({ focaliser })
</script>

<template>
  <InputGroup class="rounded-[1.75rem] bg-card shadow-md ring-1 ring-foreground/5 dark:bg-card">
    <InputGroupAddon v-if="pastilles.length || lecture" align="block-start" class="flex-wrap justify-start gap-1.5 px-3 pt-3">
      <span
        v-for="p in pastilles" :key="p.cle" :data-pastille="p.cle"
        class="inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted py-1 pr-1 pl-2.5 text-xs text-foreground"
      >
        <Icone :icone="p.icone" class="size-3.5 shrink-0 text-muted-foreground" />
        <span class="truncate">{{ p.texte }}</span>
        <span v-if="p.detail" class="truncate text-muted-foreground max-sm:hidden">{{ p.detail }}</span>
        <button type="button" class="grid size-5 shrink-0 place-items-center rounded-full hover:bg-background" :aria-label="`Retirer ${p.texte}`" @click="p.retirer">
          <Icone :icone="Cancel01Icon" class="size-3" />
        </button>
      </span>
      <span v-if="lecture" class="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground" role="status">
        <Spinner class="size-3" />Lecture du fichier
      </span>
    </InputGroupAddon>
    <label for="question-diagnostic" class="sr-only">Votre question</label>
    <InputGroupTextarea
      id="question-diagnostic" ref="champ" v-model="question" :placeholder="invite" rows="1"
      :class="['max-h-48 px-5 pt-4 text-[15px] leading-6', grande ? 'min-h-24' : 'min-h-14']" @keydown="touche"
    />
    <InputGroupAddon align="block-end" class="gap-1 px-3 pb-3">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <InputGroupButton size="icon-sm" variant="outline" class="rounded-full" aria-label="Ajouter à la question" data-action="ajouter">
            <Icone :icone="Add01Icon" />
          </InputGroupButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" class="w-72">
          <DropdownMenuItem data-outil="contour" @select="emit('outil', 'contour')"><Icone :icone="Pentagon01Icon" />Tracer une zone sur la carte</DropdownMenuItem>
          <DropdownMenuItem data-outil="cercle" @select="emit('outil', 'cercle')"><Icone :icone="CircleIcon" />Tracer un cercle sur la carte</DropdownMenuItem>
          <DropdownMenuItem data-outil="fichier" @select="fichier?.click()"><Icone :icone="Attachment01Icon" />Joindre un fichier</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem v-model="note" data-outil="note"><Icone :icone="Pdf01Icon" />Rédiger une note PDF</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem v-model="web" data-outil="web"><Icone :icone="Globe02Icon" />Chercher aussi sur le web</DropdownMenuCheckboxItem>
          <template v-if="donnees">
            <DropdownMenuSeparator />
            <DropdownMenuItem data-outil="donnees" @select="emit('outil', 'donnees')"><Icone :icone="DatabaseIcon" />Voir les données lues</DropdownMenuItem>
          </template>
        </DropdownMenuContent>
      </DropdownMenu>
      <input ref="fichier" type="file" multiple :accept="ACCEPTES" class="hidden" data-champ="fichiers" @change="choisirFichiers">
      <span class="ml-auto hidden items-center gap-1 pr-1 text-xs text-muted-foreground sm:flex">
        <Kbd class="text-foreground/75">Entrée</Kbd> pour envoyer
      </span>
      <InputGroupButton v-if="occupe" size="icon-sm" variant="secondary" class="ml-auto rounded-full sm:ml-1" aria-label="Arrêter la réponse" data-action="arreter" @click="emit('arreter')">
        <Icone :icone="SquareStopIcon" />
      </InputGroupButton>
      <InputGroupButton v-else size="icon-sm" variant="default" class="ml-auto rounded-full sm:ml-1" :disabled="vide || lecture > 0" aria-label="Envoyer la question" data-action="envoyer" @click="envoyer">
        <Icone :icone="ArrowUp02Icon" />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</template>
