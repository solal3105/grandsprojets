<script setup>
import { computed, inject, ref } from 'vue'
import { ArrowDown01Icon, Doc01Icon, Download04Icon, Pdf01Icon, Ppt01Icon, Xls01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { atelierDeCartes } from '../lib/image-carte.js'
import { telecharger as enregistrer } from '../lib/emporter.js'
import * as mesure from '../lib/mesure.js'
import { FORMATS, dessinsDuDocument, formatDe } from '../lib/document.js'
import { figuresDuDocument } from '../lib/dessins-documents.js'
import { resumeDiaporama } from '../lib/diaporama.js'
import { resumeNote } from '../lib/note.js'
import { aUneCarte } from '../lib/reponse.js'
import { toast } from '@/lib/messages.js'
import { dateLongue } from '@/lib/dates.js'

/* Le document que l'assistant a rédigé (une note, ou le rapport d'une zone
 * tracée) : son titre, ce qu'il contient, et son téléchargement dans le
 * format demandé, PDF par défaut, les autres formats dans le menu à côté
 * (lib/document.js). Il se fait dans le navigateur, avec les cartes des
 * réponses qu'il cite telles que la page les dessine (la sienne, ou celle
 * d'une question précédente de la conversation), toutes dessinées sur une
 * seule carte hors de l'écran, en quarante-cinq secondes au plus : le
 * document part sans celles qui restent. Il emporte aussi les dessins de ces
 * réponses (coupe d'une rue, rue vue de haut, profil en long), en figures
 * dans la note, le document Word et le diaporama, en tableaux dans le
 * classeur (lib/dessins-documents.js). Un rapport de zone ne se fait qu'en
 * PDF.
 *
 * Le geste qui a lancé la préparation ne vaut que quelques secondes : passé ce
 * délai, Safari sur iPhone peut refuser le téléchargement. Le fichier prêt
 * attend alors un second geste, sur le bouton principal (« Enregistrer le PDF »,
 * « Enregistrer la présentation »...). */
const DUREE_DES_CARTES = 45000
const props = defineProps({ echange: { type: Object, required: true } })
const { territoire, conversation } = inject('diagnostic')
const planDe = inject('planDe')

const ICONES = { pdf: Pdf01Icon, powerpoint: Ppt01Icon, word: Doc01Icon, excel: Xls01Icon }
// Chaque format a sa fabrique, chargée au premier document de ce format ; elle rend { fichier, nom } sans rien télécharger.
const FABRIQUES = {
  pdf: () => import('../lib/note.js').then((m) => m.preparerNote),
  powerpoint: () => import('../lib/diaporama.js').then((m) => m.preparerDiaporama),
  word: () => import('../lib/word.js').then((m) => m.preparerWord),
  excel: () => import('../lib/classeur.js').then((m) => m.preparerClasseur),
}

const doc = computed(() => { void props.echange.v; return props.echange.r.document })
const format = computed(() => formatDe(doc.value))
const autres = computed(() => (doc.value.rapport ? [] : Object.keys(FORMATS).filter((f) => f !== format.value)))
const resume = computed(() => (doc.value.rapport ? `Rapport PDF, ${resumeNote(doc.value)}` : `${FORMATS[format.value].objet}, ${format.value === 'powerpoint' ? resumeDiaporama(doc.value, figures.value) : format.value === 'excel' ? resumeNote(doc.value, 0, feuilles.value) : resumeNote(doc.value, figures.value)}`))
const attente = ref(null)
// Le fichier fait qui attend le second geste : { fichier, nom, format }.
const pret = ref(null)

// Les questions dont l'assistant se souvenait (les quatre dernières terminées) : une partie de la note peut citer leur carte.
function memoire() {
  const tour = props.echange.r.tour
  return conversation.echanges.filter((e) => e.r.tour < tour && e.r.termine && !e.r.erreur && !e.r.arretee).sort((a, b) => a.r.tour - b.r.tour).slice(-4)
}

// Les dessins que le document emporte : ceux de sa réponse et des réponses dont il montre la carte.
const reponseDe = (k) => (k === 'ici' ? props.echange : memoire()[k])?.r
const dessins = computed(() => { void props.echange.v; return doc.value ? dessinsDuDocument(doc.value, reponseDe) : [] })
const figures = computed(() => [...figuresDuDocument(dessins.value).values()].flat().length)
// Un classeur ne porte pas de dessin : il a une feuille de mesures par rue et par profil en long.
const feuilles = computed(() => dessins.value.reduce((n, d) => n + d.coupes.length + d.profils.length, 0))

const mesureeDe = (f) => (doc.value.rapport ? 'zone_report' : f === 'pdf' ? 'pdf_note' : f)

// Sur un écran tactile, un téléchargement lancé sans geste récent n'arrive pas toujours (Safari d'iPhone) ; un
// ordinateur le donne sans geste.
const gesteEchu = () => navigator.userActivation?.isActive === false && matchMedia('(pointer: coarse)').matches

function donner({ fichier, nom, format: f }) {
  enregistrer(nom, fichier)
  mesure.reponseEmportee(props.echange.r, mesureeDe(f))
}

// Le bouton principal donne le fichier prêt, quel que soit son format ; sinon il fait le document au format demandé.
function principal() {
  if (!pret.value) return telecharger(format.value)
  donner(pret.value)
  pret.value = null
}

async function telecharger(f) {
  attente.value = f
  pret.value = null
  const passees = memoire(), T = territoire.noms.value
  const atelier = atelierDeCartes({ limite: Date.now() + DUREE_DES_CARTES })
  const carteDe = (k, couches = null) => {
    const e = k === 'ici' ? props.echange : passees[k]
    return e && aUneCarte(e.r) ? atelier.image(e.r, planDe(e), T, { couches }) : null
  }
  try {
    const date = dateLongue(props.echange.r.finiLe || Date.now()), preparer = await FABRIQUES[f]()
    const fait = { ...(await preparer(doc.value, { territoire: territoire.territoire.value?.nom || doc.value.territoire || '', date, carteDe, dessins: dessins.value })), format: f }
    if (gesteEchu()) pret.value = fait
    else donner(fait)
  } catch (e) {
    toast(e.message || 'Le document n\'a pas pu être préparé.', 'error')
    mesure.reponseEmportee(props.echange.r, mesureeDe(f), false)
  } finally {
    atelier.fermer()
    attente.value = null
  }
}
</script>

<template>
  <!-- Les boutons passent sous le titre quand la carte est étroite (la colonne de la conversation), pas seulement sur un téléphone. -->
  <div v-if="doc" class="@container" data-note :data-format="format">
    <div class="flex flex-col gap-4 rounded-3xl bg-card p-4 ring-1 ring-foreground/8 @xl:flex-row @xl:items-center">
    <div class="flex min-w-0 flex-1 items-center gap-4">
      <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-muted text-foreground/80"><Icone :icone="ICONES[format]" class="size-5" /></span>
      <div class="min-w-0 flex-1">
        <p class="leading-snug font-medium text-balance">{{ doc.titre }}</p>
        <p class="mt-0.5 text-sm text-muted-foreground">{{ resume }}</p>
      </div>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <Button :disabled="Boolean(attente)" data-action="telecharger-note" :data-pret="pret ? '' : null" @click="principal">
        <Spinner v-if="attente === format" data-icon="inline-start" /><Icone v-else :icone="Download04Icon" data-icon="inline-start" />
        {{ attente === format ? 'Préparation du document' : pret ? FORMATS[pret.format].pret : doc.rapport ? 'Télécharger le rapport' : FORMATS[format].bouton }}
      </Button>
      <DropdownMenu v-if="autres.length">
        <DropdownMenuTrigger as-child>
          <Button :disabled="Boolean(attente)" variant="outline" size="icon" aria-label="Télécharger dans un autre format" data-action="autres-formats">
            <Spinner v-if="attente && attente !== format" /><Icone v-else :icone="ArrowDown01Icon" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-60">
          <DropdownMenuLabel>Le même document en</DropdownMenuLabel>
          <DropdownMenuItem v-for="f in autres" :key="f" :data-format="f" @select="telecharger(f)"><Icone :icone="ICONES[f]" />{{ FORMATS[f].nom }}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    </div>
  </div>
</template>
