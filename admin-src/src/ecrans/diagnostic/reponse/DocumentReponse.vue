<script setup>
import { computed, inject, ref } from 'vue'
import { Download04Icon, Pdf01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { imageDeCarte } from '../lib/image-carte.js'
import * as mesure from '../lib/mesure.js'
import { resumeNote, telechargerNote } from '../lib/note.js'
import { aUneCarte } from '../lib/reponse.js'
import { toast } from '@/lib/messages.js'

/* Le document PDF que l'assistant a rédigé (une note, ou le rapport d'une
 * zone tracée) : son titre, ce qu'il contient, et son téléchargement. Le PDF
 * se fait dans le navigateur, avec les cartes des réponses qu'il cite telles
 * que la page les dessine (la sienne, ou celle d'une question précédente de
 * la conversation). */
const props = defineProps({ echange: { type: Object, required: true } })
const { territoire, conversation } = inject('diagnostic')
const planDe = inject('planDe')

const doc = computed(() => { void props.echange.v; return props.echange.r.document })
const attente = ref(false)

// Les questions dont l'assistant se souvenait (les quatre dernières terminées) : une partie de la note peut citer leur carte.
function memoire() {
  const tour = props.echange.r.tour
  return conversation.echanges.filter((e) => e.r.tour < tour && e.r.termine && !e.r.erreur && !e.r.arretee).sort((a, b) => a.r.tour - b.r.tour).slice(-4)
}

async function telecharger() {
  attente.value = true
  const passees = memoire(), T = territoire.noms.value, format = doc.value.rapport ? 'zone_report' : 'pdf_note'
  const carteDe = (k, couches = null) => {
    const e = k === 'ici' ? props.echange : passees[k]
    return e && aUneCarte(e.r) ? imageDeCarte(e.r, planDe(e), T, { couches }) : null
  }
  try {
    const date = new Date(props.echange.r.finiLe || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    await telechargerNote(doc.value, { territoire: territoire.territoire.value?.nom || doc.value.territoire || '', date, carteDe })
    mesure.reponseEmportee(props.echange.r, format)
  } catch (e) {
    toast(e.message || 'Le document n\'a pas pu être préparé.', 'error')
    mesure.reponseEmportee(props.echange.r, format, false)
  } finally {
    attente.value = false
  }
}
</script>

<template>
  <div v-if="doc" class="flex flex-col gap-4 rounded-3xl bg-card p-4 ring-1 ring-foreground/8 sm:flex-row sm:items-center" data-note>
    <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-muted text-foreground/80"><Icone :icone="Pdf01Icon" class="size-5" /></span>
    <div class="min-w-0 flex-1">
      <p class="leading-snug font-medium text-balance">{{ doc.titre }}</p>
      <p class="mt-0.5 text-sm text-muted-foreground">{{ doc.rapport ? 'Rapport PDF' : 'Note PDF' }}, {{ resumeNote(doc) }}</p>
    </div>
    <Button :disabled="attente" data-action="telecharger-note" @click="telecharger">
      <Spinner v-if="attente" data-icon="inline-start" /><Icone v-else :icone="Download04Icon" data-icon="inline-start" />
      {{ attente ? 'Préparation du PDF' : doc.rapport ? 'Télécharger le rapport' : 'Télécharger la note' }}
    </Button>
  </div>
</template>
