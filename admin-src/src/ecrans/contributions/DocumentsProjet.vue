<script setup>
import { inject, ref } from 'vue'
import { FileText, Plus, RotateCcw, X } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import { boutonIcone, champ } from '@console/ui/classes.js'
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
    :class="['rounded-2xl transition-colors duration-200', survol ? 'bg-paper ring-2 ring-inset ring-ink/20 dark:bg-white/[0.04] dark:ring-white/25' : '']"
    @dragover.prevent="survol = true"
    @dragleave.self="survol = false"
    @drop.prevent="deposer"
  >
    <ul v-if="existants.length || choix.nouveaux.length" id="cw-docs-list" class="space-y-2">
      <li v-for="d in existants" :key="`e${d.id}`" class="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2 dark:border-white/10">
        <FileText class="h-4 w-4 shrink-0 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" :class="['block truncate text-[14px] font-medium underline-offset-2 hover:underline', estRetire(d) ? 'text-ink-muted line-through dark:text-white/50' : 'text-ink dark:text-white']">{{ d.title || 'Document' }}</a>
          <p v-if="estRetire(d)" class="text-[12px] text-ink-muted dark:text-white/60">Sera retiré à l'enregistrement</p>
        </div>
        <Bouton v-if="estRetire(d)" variante="fantome" taille="xs" @click="basculer(d)">
          <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" /> Garder
        </Bouton>
        <button v-else type="button" :class="[boutonIcone, 'hover:!bg-primary-light hover:!text-primary-ink dark:hover:!bg-red-400/10 dark:hover:!text-red-300']" :aria-label="`Retirer le document ${d.title || ''}`" title="Retirer le document" @click="basculer(d)">
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
      <li v-for="d in choix.nouveaux" :key="`n${d.cle}`" class="cw-doc-item flex items-center gap-3 rounded-xl border border-dashed border-black/15 px-3.5 py-2 dark:border-white/15">
        <FileText class="h-4 w-4 shrink-0 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <input
            :value="d.titre"
            type="text"
            maxlength="200"
            :aria-label="`Titre affiché du document ${d.fichier.name}`"
            :class="[champ, 'cw-doc-title h-9 text-[14px]']"
            placeholder="Titre affiché sur la fiche"
            @input="renommer(d.cle, $event.target.value)"
          >
          <p class="mt-1 truncate text-[12px] text-ink-muted dark:text-white/60">{{ d.fichier.name }}, {{ poidsFichier(d.fichier.size) }}. Envoyé à l'enregistrement.</p>
        </div>
        <button type="button" :class="boutonIcone" :data-remove-doc="d.cle" :aria-label="`Ne pas ajouter ${d.fichier.name}`" title="Ne pas ajouter ce document" @click="enlever(d.cle)">
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <p v-else class="cw-docs-empty text-[14px] text-ink-muted dark:text-white/60">
      Aucun document. Les PDF ajoutés ici sont proposés au téléchargement sur la fiche publique.
    </p>

    <Bouton id="cw-add-doc" variante="contour" taille="sm" class="mt-3" @click="entree?.click()">
      <Plus class="h-4 w-4" aria-hidden="true" /> Ajouter des PDF
    </Bouton>
    <input id="cw-doc-file" ref="entree" type="file" accept="application/pdf,.pdf" multiple class="hidden" @change="ajouter($event.target.files); $event.target.value = ''">
  </div>
</template>
