<script setup>
import { inject, ref } from 'vue'
import { FileText, Plus, RotateCcw, X } from 'lucide-vue-next'
import { Button } from '@console/components/ui/button'
import { Input } from '@console/components/ui/input'
import { lienSur } from '@console/lib/securite.js'
import { poidsFichier } from '@console/lib/fichiers.js'

/* Les documents d'un projet (PDF de concertation, plans, délibérations) :
 * ceux qu'il a déjà, qu'on peut retirer, et ceux qu'on ajoute, dont on règle
 * le titre affiché sur la fiche publique. Le modèle dit ce qui changera à
 * l'enregistrement ; rien ne part avant. */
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
    :class="['rounded-lg transition-colors', survol ? 'bg-muted ring-2 ring-inset ring-ring/40' : '']"
    @dragover.prevent="survol = true"
    @dragleave.self="survol = false"
    @drop.prevent="deposer"
  >
    <ul v-if="existants.length || choix.nouveaux.length" id="cw-docs-list" class="space-y-2">
      <li v-for="d in existants" :key="`e${d.id}`" class="flex items-center gap-3 rounded-md border px-3 py-2">
        <FileText class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" :class="['block truncate text-sm font-medium underline-offset-4 hover:underline', estRetire(d) ? 'text-muted-foreground line-through' : '']">{{ d.title || 'Document' }}</a>
          <p v-if="estRetire(d)" class="text-xs text-muted-foreground">Sera retiré à l'enregistrement</p>
        </div>
        <Button v-if="estRetire(d)" variant="ghost" size="sm" @click="basculer(d)"><RotateCcw /> Garder</Button>
        <Button v-else variant="ghost" size="icon-sm" class="hover:bg-destructive/10 hover:text-destructive" :aria-label="`Retirer le document ${d.title || ''}`" title="Retirer le document" @click="basculer(d)">
          <X />
        </Button>
      </li>
      <li v-for="d in choix.nouveaux" :key="`n${d.cle}`" class="cw-doc-item flex items-center gap-3 rounded-md border border-dashed px-3 py-2">
        <FileText class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
          <p class="mt-1 truncate text-xs text-muted-foreground">{{ d.fichier.name }}, {{ poidsFichier(d.fichier.size) }}. Envoyé à l'enregistrement.</p>
        </div>
        <Button variant="ghost" size="icon-sm" :data-remove-doc="d.cle" :aria-label="`Ne pas ajouter ${d.fichier.name}`" title="Ne pas ajouter ce document" @click="enlever(d.cle)">
          <X />
        </Button>
      </li>
    </ul>
    <p v-else class="cw-docs-empty text-sm text-muted-foreground">
      Aucun document. Les PDF ajoutés ici sont proposés au téléchargement sur la fiche publique.
    </p>

    <Button id="cw-add-doc" variant="outline" size="sm" class="mt-3" @click="entree?.click()">
      <Plus /> Ajouter des PDF
    </Button>
    <input id="cw-doc-file" ref="entree" type="file" accept="application/pdf,.pdf" multiple class="hidden" @change="ajouter($event.target.files); $event.target.value = ''">
  </div>
</template>
