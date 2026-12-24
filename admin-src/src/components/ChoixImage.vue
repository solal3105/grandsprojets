<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowTurnBackwardIcon, Delete02Icon, ImageAdd01Icon, ImageUpload01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import ZoneDepot from '@/components/ZoneDepot.vue'
import { poidsFichier, refusImage, useAdresseFichier } from '@/lib/fichiers.js'
import { toast } from '@/lib/messages.js'

/* Une image (couverture d'un projet, logo de l'espace) : on en dépose une,
 * on la remplace, on la retire. Le modèle dit ce qui changera à
 * l'enregistrement, un nouveau fichier ou le retrait de l'image actuelle :
 * rien ne part avant. Par défaut, l'image se montre en entier sur le fond où
 * elle paraîtra (`fond` clair ou sombre), quel que soit le thème de
 * l'administration ; le slot `apercu` la montre autrement. `id` va au champ
 * de fichier, pour qu'une étiquette (FieldLabel for) le désigne. Une image
 * `petite` (icône d'onglet) se montre à gauche de ses boutons. Ses boutons
 * disent pour quelle image ils agissent (`description`) : une page qui porte
 * plusieurs images (logos, icône d'onglet) n'a pas trois « Remplacer »
 * pareils. */
const choix = defineModel({ type: Object, required: true }) // { fichier: File|null, retiree: bool }
const props = defineProps({
  id: { type: String, required: true },
  actuelle: { type: String, default: '' },
  description: { type: String, required: true },
  fond: { type: String, default: 'clair' },
  types: { type: Object, required: true },
  maxMo: { type: Number, default: 5 },
  conseil: { type: String, default: '' },
  petite: { type: Boolean, default: false },
})

const entree = ref(null)
const locale = useAdresseFichier(() => choix.value.fichier)
const apercu = computed(() => locale.value || (choix.value.retiree ? '' : props.actuelle))
const illisible = ref(false)
watch(apercu, () => { illisible.value = false })
const formats = computed(() => {
  const noms = [...new Set(Object.values(props.types))]
  return `${noms.slice(0, -1).join(', ')} ou ${noms.at(-1)}`
})

function prendre(f) {
  if (!f) return
  const refus = refusImage(f, props.types, props.maxMo)
  if (refus) { toast(refus, 'error'); return }
  choix.value = { fichier: f, retiree: false }
}
function retirer() { choix.value = { fichier: null, retiree: !!props.actuelle } }
function garder() { choix.value = { fichier: null, retiree: false } }
</script>

<template>
  <div>
    <figure v-if="apercu" :class="['overflow-hidden rounded-3xl ring-1 ring-foreground/10', petite && 'flex']">
      <slot name="apercu" :adresse="apercu">
        <div :class="['flex items-center justify-center', petite ? 'w-28 shrink-0 p-4' : 'h-32 p-6', fond === 'sombre' ? 'bg-zinc-900 text-zinc-400' : 'bg-white text-zinc-500']">
          <p v-if="illisible" class="text-center text-xs text-pretty">L'image ne s'affiche pas. Remplacez-la, ou retirez-la.</p>
          <img v-else :src="apercu" :alt="description" :class="petite ? 'size-12 object-contain' : 'max-h-full max-w-full object-contain'" @error="illisible = true">
        </div>
      </slot>
      <figcaption :class="['flex flex-wrap items-center gap-2 bg-muted/50 px-4 py-3', petite && 'min-w-0 flex-1 content-center']">
        <span class="min-w-0 basis-full truncate text-[0.8rem] text-muted-foreground">
          <template v-if="choix.fichier">{{ choix.fichier.name }}, {{ poidsFichier(choix.fichier.size) }}. Elle sera envoyée à l'enregistrement.</template>
          <template v-else>Image actuelle</template>
        </span>
        <Button variant="outline" size="sm" @click="entree?.click()"><Icone :icone="ImageUpload01Icon" /> Remplacer<span class="sr-only"> : {{ description }}</span></Button>
        <Button variant="ghost" size="sm" class="text-destructive hover:bg-destructive/10 hover:text-destructive" @click="retirer"><Icone :icone="Delete02Icon" /> Retirer<span class="sr-only"> : {{ description }}</span></Button>
      </figcaption>
    </figure>

    <template v-else>
      <ZoneDepot
        :icone="ImageAdd01Icon"
        titre="Déposez une image, ou cliquez pour la choisir"
        :texte="`${formats}, ${maxMo} Mo au plus.${conseil ? ` ${conseil}` : ''}`"
        @choisir="entree?.click()"
        @deposer="prendre"
      />
      <p v-if="choix.retiree" class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted-foreground">
        L'image actuelle sera retirée à l'enregistrement.
        <Button variant="link" size="sm" class="h-auto p-0" @click="garder"><Icone :icone="ArrowTurnBackwardIcon" /> La garder<span class="sr-only"> : {{ description }}</span></Button>
      </p>
    </template>

    <input :id="id" ref="entree" type="file" :accept="Object.keys(types).join(',')" class="hidden" @change="prendre($event.target.files?.[0]); $event.target.value = ''">
  </div>
</template>
