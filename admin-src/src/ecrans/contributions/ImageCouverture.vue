<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { ImagePlus, RotateCcw } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import { poidsFichier } from '@console/lib/fichiers.js'

/* L'image de couverture d'un projet : on en dépose une, on la remplace, on la
 * retire. Le modèle dit ce qui changera à l'enregistrement : un nouveau
 * fichier, ou le retrait de l'image actuelle. Rien ne part avant. */
const choix = defineModel({ type: Object, required: true }) // { fichier: File|null, retiree: bool }
const props = defineProps({ actuelle: { type: String, default: '' } })
const { toast } = inject('contexte')

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MO = 10
const entree = ref(null)
const survol = ref(false)
const apercu = ref('')

watch(() => choix.value.fichier, (f) => {
  if (apercu.value) URL.revokeObjectURL(apercu.value)
  apercu.value = f ? URL.createObjectURL(f) : ''
}, { immediate: true })
onBeforeUnmount(() => { if (apercu.value) URL.revokeObjectURL(apercu.value) })

const source = computed(() => apercu.value || (!choix.value.retiree ? props.actuelle : ''))

function prendre(f) {
  if (!f) return
  if (!TYPES.includes(f.type)) { toast('L\'image doit être un fichier JPG, PNG ou WebP.', 'error'); return }
  if (f.size > MAX_MO * 1024 * 1024) { toast(`Cette image pèse ${poidsFichier(f.size)} : la limite est de ${MAX_MO} Mo.`, 'error'); return }
  choix.value = { fichier: f, retiree: false }
}
function deposer(e) { survol.value = false; prendre(e.dataTransfer?.files?.[0]) }
function retirer() { choix.value = { fichier: null, retiree: !!props.actuelle } }
function garder() { choix.value = { fichier: null, retiree: false } }
</script>

<template>
  <div id="cw-cover">
    <figure v-if="source" class="overflow-hidden rounded-2xl ring-1 ring-inset ring-black/[0.08] dark:ring-white/10">
      <img id="cw-cover-img" :src="source" alt="Image de couverture du projet" class="h-56 w-full object-cover">
      <figcaption class="flex flex-wrap items-center gap-2 border-t border-line bg-white px-4 py-2.5 dark:border-white/10 dark:bg-nuit-carte">
        <span class="min-w-0 basis-full text-[13px] text-ink-muted dark:text-white/60 sm:flex-1 sm:basis-auto sm:truncate">
          <template v-if="choix.fichier">{{ choix.fichier.name }}, {{ poidsFichier(choix.fichier.size) }}. Elle sera envoyée à l'enregistrement.</template>
          <template v-else>Image actuelle du projet</template>
        </span>
        <Bouton id="cw-cover-change-btn" variante="contour" taille="xs" @click="entree?.click()">Remplacer</Bouton>
        <Bouton variante="danger" taille="xs" @click="retirer">Retirer</Bouton>
      </figcaption>
    </figure>

    <template v-else>
      <button
        id="cw-cover-drop"
        type="button"
        :class="['flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-6 py-8 text-center transition-colors duration-200', survol ? 'border-ink/50 bg-paper dark:border-white/50 dark:bg-white/[0.06]' : 'border-black/15 bg-paper/60 hover:border-black/30 dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-white/30']"
        @click="entree?.click()"
        @dragover.prevent="survol = true"
        @dragleave="survol = false"
        @drop.prevent="deposer"
      >
        <ImagePlus class="h-5 w-5 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <span class="text-[14px] font-medium text-ink dark:text-white">Déposez une image, ou cliquez pour la choisir</span>
        <span class="text-[13px] text-ink-muted dark:text-white/60">JPG, PNG ou WebP, {{ MAX_MO }} Mo au plus. Elle illustre le projet dans la liste et sur sa fiche.</span>
      </button>
      <p v-if="choix.retiree" class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-muted dark:text-white/60">
        L'image actuelle sera retirée à l'enregistrement.
        <button type="button" class="inline-flex items-center gap-1 font-medium text-ink underline-offset-2 hover:underline dark:text-white" @click="garder">
          <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" /> La garder
        </button>
      </p>
    </template>

    <input id="cw-cover-file" ref="entree" type="file" :accept="TYPES.join(',')" class="hidden" @change="prendre($event.target.files?.[0]); $event.target.value = ''">
  </div>
</template>
