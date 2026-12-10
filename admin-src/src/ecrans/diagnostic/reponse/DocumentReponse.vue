<script setup>
import { computed, inject, ref } from 'vue'
import { Download04Icon, Pdf01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { atelierDeCartes } from '../lib/image-carte.js'
import { telecharger as enregistrer } from '../lib/emporter.js'
import * as mesure from '../lib/mesure.js'
import { preparerNote, resumeNote } from '../lib/note.js'
import { aUneCarte } from '../lib/reponse.js'
import { toast } from '@/lib/messages.js'
import { dateLongue } from '@/lib/dates.js'

/* Le document PDF que l'assistant a rédigé (une note, ou le rapport d'une
 * zone tracée) : son titre, ce qu'il contient, et son téléchargement. Le PDF
 * se fait dans le navigateur, avec les cartes des réponses qu'il cite telles
 * que la page les dessine (la sienne, ou celle d'une question précédente de
 * la conversation), toutes dessinées sur une seule carte hors de l'écran, en
 * quarante-cinq secondes au plus : le document part sans celles qui restent.
 *
 * Le geste qui a lancé la préparation ne vaut que quelques secondes : passé ce
 * délai, Safari sur iPhone peut refuser le téléchargement. Le PDF prêt attend alors
 * un second geste, sur le même bouton (« Enregistrer le PDF »). */
const DUREE_DES_CARTES = 45000
const props = defineProps({ echange: { type: Object, required: true } })
const { territoire, conversation } = inject('diagnostic')
const planDe = inject('planDe')

const doc = computed(() => { void props.echange.v; return props.echange.r.document })
const attente = ref(false)
const pret = ref(null)

// Les questions dont l'assistant se souvenait (les quatre dernières terminées) : une partie de la note peut citer leur carte.
function memoire() {
  const tour = props.echange.r.tour
  return conversation.echanges.filter((e) => e.r.tour < tour && e.r.termine && !e.r.erreur && !e.r.arretee).sort((a, b) => a.r.tour - b.r.tour).slice(-4)
}

// Sur un écran tactile, un téléchargement lancé sans geste récent n'arrive pas toujours (Safari d'iPhone) ; un
// ordinateur le donne sans geste.
const gesteEchu = () => navigator.userActivation?.isActive === false && matchMedia('(pointer: coarse)').matches

function donner({ fichier, nom }, format) {
  enregistrer(nom, fichier)
  mesure.reponseEmportee(props.echange.r, format)
}

async function telecharger() {
  const format = doc.value.rapport ? 'zone_report' : 'pdf_note'
  if (pret.value) {
    donner(pret.value, format)
    pret.value = null
    return
  }
  attente.value = true
  const passees = memoire(), T = territoire.noms.value
  const atelier = atelierDeCartes({ limite: Date.now() + DUREE_DES_CARTES })
  const carteDe = (k, couches = null) => {
    const e = k === 'ici' ? props.echange : passees[k]
    return e && aUneCarte(e.r) ? atelier.image(e.r, planDe(e), T, { couches }) : null
  }
  try {
    const date = dateLongue(props.echange.r.finiLe || Date.now())
    const pdf = await preparerNote(doc.value, { territoire: territoire.territoire.value?.nom || doc.value.territoire || '', date, carteDe })
    if (gesteEchu()) pret.value = pdf
    else donner(pdf, format)
  } catch (e) {
    toast(e.message || 'Le document n\'a pas pu être préparé.', 'error')
    mesure.reponseEmportee(props.echange.r, format, false)
  } finally {
    atelier.fermer()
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
    <Button :disabled="attente" data-action="telecharger-note" :data-pret="pret ? '' : null" @click="telecharger">
      <Spinner v-if="attente" data-icon="inline-start" /><Icone v-else :icone="Download04Icon" data-icon="inline-start" />
      {{ attente ? 'Préparation du PDF' : pret ? 'Enregistrer le PDF' : doc.rapport ? 'Télécharger le rapport' : 'Télécharger la note' }}
    </Button>
  </div>
</template>
