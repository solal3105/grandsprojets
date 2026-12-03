<script setup>
import { inject, ref } from 'vue'
import { Add01Icon, ArrowTurnBackwardIcon, Cancel01Icon, Pdf01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Icone from '@/components/Icone.vue'
import { lienSur } from '@/lib/securite.js'
import { poidsFichier } from '@/lib/fichiers.js'

/* Les documents d'un projet (PDF de concertation, plans, délibérations) :
 * ceux qu'il a déjà, qu'on peut retirer, et ceux qu'on ajoute, dont on règle
 * le titre affiché sur la fiche publique. Le modèle dit ce qui changera à
 * l'enregistrement ; rien ne part avant. On peut aussi déposer des PDF sur la
 * liste. */
const choix = defineModel({ type: Object, required: true }) // { retires: [{ id, title }], nouveaux: [{ cle, fichier, titre }] }
defineProps({ existants: { type: Array, default: () => [] } })
const { toast } = inject('contexte')

const entree = ref(null)
const survol = ref(false)
let compteur = 0

const estRetire = (d) => choix.value.retires.some((r) => r.id === d.id)

function ajouter(fichiers) {
  const pdf = [...(fichiers || [])].filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name))
  const refuses = (fichiers?.length || 0) - pdf.length
  if (refuses) toast(refuses > 1 ? `${refuses} fichiers ne sont pas des PDF : ils n'ont pas été ajoutés.` : 'Ce fichier n\'est pas un PDF : il n\'a pas été ajouté.', 'error')
  if (!pdf.length) return
  choix.value = {
    ...choix.value,
    nouveaux: [...choix.value.nouveaux, ...pdf.map((f) => ({ cle: ++compteur, fichier: f, titre: f.name.replace(/\.pdf$/i, '') }))],
  }
}
function renommer(cle, titre) {
  choix.value = { ...choix.value, nouveaux: choix.value.nouveaux.map((d) => (d.cle === cle ? { ...d, titre } : d)) }
}
function enlever(cle) {
  choix.value = { ...choix.value, nouveaux: choix.value.nouveaux.filter((d) => d.cle !== cle) }
}
function basculer(d) {
  const retires = estRetire(d) ? choix.value.retires.filter((r) => r.id !== d.id) : [...choix.value.retires, { id: d.id, title: d.title }]
  choix.value = { ...choix.value, retires }
}
function deposer(e) { survol.value = false; ajouter(e.dataTransfer?.files) }
</script>

<template>
  <div
    :class="['-m-2 rounded-3xl p-2 transition-colors', survol ? 'bg-primary/5 ring-2 ring-primary/40 ring-inset' : '']"
    @dragover.prevent="survol = true"
    @dragleave.self="survol = false"
    @drop.prevent="deposer"
  >
    <ul v-if="existants.length || choix.nouveaux.length" id="cw-docs-list" class="space-y-2">
      <li v-for="d in existants" :key="`e${d.id}`" class="flex items-center gap-3 rounded-2xl bg-muted/50 py-2 pr-2 pl-2.5">
        <span :class="['flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4', estRetire(d) ? 'bg-muted text-muted-foreground' : 'bg-destructive/10 text-destructive']"><Icone :icone="Pdf01Icon" /></span>
        <div class="min-w-0 flex-1">
          <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" :class="['block truncate text-sm font-medium underline-offset-4 hover:underline', estRetire(d) ? 'text-muted-foreground line-through' : '']">{{ d.title || 'Document' }}</a>
          <p v-if="estRetire(d)" class="text-xs text-muted-foreground">Sera retiré à l'enregistrement</p>
        </div>
        <Button v-if="estRetire(d)" variant="ghost" size="sm" @click="basculer(d)"><Icone :icone="ArrowTurnBackwardIcon" /> Garder</Button>
        <Button v-else variant="ghost" size="icon-sm" class="hover:bg-destructive/10 hover:text-destructive" :aria-label="`Retirer le document ${d.title || ''}`" title="Retirer le document" @click="basculer(d)">
          <Icone :icone="Cancel01Icon" />
        </Button>
      </li>
      <li v-for="d in choix.nouveaux" :key="`n${d.cle}`" class="cw-doc-item flex items-center gap-3 rounded-2xl border border-dashed py-2 pr-2 pl-2.5">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive [&_svg]:size-4"><Icone :icone="Pdf01Icon" /></span>
        <div class="min-w-0 flex-1">
          <Input
            :model-value="d.titre"
            type="text"
            maxlength="200"
            :aria-label="`Titre affiché du document ${d.fichier.name}`"
            class="cw-doc-title h-8"
            placeholder="Titre affiché sur la fiche"
            @update:model-value="renommer(d.cle, $event)"
          />
          <p class="mt-1 truncate px-3 text-xs text-muted-foreground">{{ d.fichier.name }}, {{ poidsFichier(d.fichier.size) }}. Envoyé à l'enregistrement.</p>
        </div>
        <Button variant="ghost" size="icon-sm" :data-remove-doc="d.cle" :aria-label="`Ne pas ajouter ${d.fichier.name}`" title="Ne pas ajouter ce document" @click="enlever(d.cle)">
          <Icone :icone="Cancel01Icon" />
        </Button>
      </li>
    </ul>
    <p v-else class="cw-docs-empty text-sm text-pretty text-muted-foreground">
      Aucun document pour l'instant. Choisissez des PDF, ou déposez-les ici.
    </p>

    <Button id="cw-add-doc" variant="outline" class="mt-4" @click="entree?.click()">
      <Icone :icone="Add01Icon" /> Ajouter des PDF
    </Button>
    <input id="cw-doc-file" ref="entree" type="file" accept="application/pdf,.pdf" multiple class="hidden" @change="ajouter($event.target.files); $event.target.value = ''">
  </div>
</template>
