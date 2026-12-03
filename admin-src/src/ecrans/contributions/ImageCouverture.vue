<script setup>
import { inject, ref } from 'vue'
import { ArrowTurnBackwardIcon, Delete02Icon, ImageAdd01Icon, ImageUpload01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import ZoneDepot from '@/components/ZoneDepot.vue'
import { poidsFichier } from '@/lib/fichiers.js'

/* L'image de couverture d'un projet : on en dépose une, on la remplace, on la
 * retire. Le modèle dit ce qui changera à l'enregistrement : un nouveau
 * fichier, ou le retrait de l'image actuelle. Rien ne part avant. `apercu`
 * est l'image que le projet aura, calculée par le formulaire qui la montre
 * aussi sur la carte. */
const choix = defineModel({ type: Object, required: true }) // { fichier: File|null, retiree: bool }
const props = defineProps({
  actuelle: { type: String, default: '' },
  apercu: { type: String, default: '' },
})
const { toast } = inject('contexte')

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MO = 10
const entree = ref(null)

function prendre(f) {
  if (!f) return
  if (!TYPES.includes(f.type)) { toast('L\'image doit être un fichier JPG, PNG ou WebP.', 'error'); return }
  if (f.size > MAX_MO * 1024 * 1024) { toast(`Cette image pèse ${poidsFichier(f.size)} : la limite est de ${MAX_MO} Mo.`, 'error'); return }
  choix.value = { fichier: f, retiree: false }
}
function retirer() { choix.value = { fichier: null, retiree: !!props.actuelle } }
function garder() { choix.value = { fichier: null, retiree: false } }
</script>

<template>
  <div id="cw-cover">
    <figure v-if="apercu" class="overflow-hidden rounded-3xl ring-1 ring-foreground/5 dark:ring-foreground/10">
      <img id="cw-cover-img" :src="apercu" alt="Image de couverture du projet" class="aspect-[16/9] w-full bg-muted object-cover">
      <figcaption class="flex flex-wrap items-center gap-2 bg-muted/50 px-4 py-3">
        <span class="min-w-0 basis-full text-[0.8rem] text-muted-foreground sm:flex-1 sm:basis-auto sm:truncate">
          <template v-if="choix.fichier">{{ choix.fichier.name }}, {{ poidsFichier(choix.fichier.size) }}. Elle sera envoyée à l'enregistrement.</template>
          <template v-else>Image actuelle du projet</template>
        </span>
        <Button id="cw-cover-change-btn" variant="outline" size="sm" @click="entree?.click()"><Icone :icone="ImageUpload01Icon" /> Remplacer</Button>
        <Button variant="ghost" size="sm" class="text-destructive hover:bg-destructive/10 hover:text-destructive" @click="retirer"><Icone :icone="Delete02Icon" /> Retirer</Button>
      </figcaption>
    </figure>

    <template v-else>
      <ZoneDepot
        id="cw-cover-drop"
        :icone="ImageAdd01Icon"
        titre="Déposez une image, ou cliquez pour la choisir"
        :texte="`JPG, PNG ou WebP, ${MAX_MO} Mo au plus. Une photo en largeur rend le mieux.`"
        @choisir="entree?.click()"
        @deposer="prendre"
      />
      <p v-if="choix.retiree" class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted-foreground">
        L'image actuelle sera retirée à l'enregistrement.
        <Button variant="link" size="sm" class="h-auto p-0" @click="garder"><Icone :icone="ArrowTurnBackwardIcon" /> La garder</Button>
      </p>
    </template>

    <input id="cw-cover-file" ref="entree" type="file" :accept="TYPES.join(',')" class="hidden" @change="prendre($event.target.files?.[0]); $event.target.value = ''">
  </div>
</template>
