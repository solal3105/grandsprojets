<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Textarea } from '@/components/ui/textarea'
import { useTheme } from '@/lib/theme.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'
import { sortieAuClavier } from './editeur-clavier.js'

/* L'article d'un projet, rédigé avec mise en forme dans l'éditeur Toast UI,
 * chargé à la première ouverture avec ses feuilles et ses mots en français.
 * Une image collée ou déposée part tout de suite dans le stockage, l'article
 * garde son adresse. Sans l'éditeur (morceau qui n'arrive pas), un simple
 * champ de texte en Markdown prend sa place. */
const chargerEditeur = () => Promise.all([
  import('@toast-ui/editor'),
  import('@toast-ui/editor/dist/i18n/fr-fr'),
  import('./editeur.css'),
]).then(([m]) => m.default)

const texte = defineModel({ type: String, default: '' })
const props = defineProps({
  categorie: { type: String, default: '' },
  nom: { type: String, default: '' },
})
const { theme } = useTheme()
const hote = ref(null)
const secours = ref(false)
let editeur = null
let dernier = texte.value
let demonte = false

const OUTILS = [
  ['heading', 'bold', 'italic', 'strike'],
  ['hr', 'quote'],
  ['ul', 'ol'],
  ['table', 'image', 'link'],
  ['code', 'codeblock'],
]

async function envoyerImage(fichier, rappel) {
  try {
    const adresse = await api.uploadArticleImage(fichier, props.categorie || 'general', props.nom || 'article')
    rappel(adresse, fichier.name || 'image')
  } catch (e) {
    console.warn('[administration] image de l\'article', e)
    toast(`L'image n'a pas pu être ajoutée à l'article : ${e?.message || 'erreur inconnue'}`, 'error')
  }
}

onMounted(async () => {
  const Editeur = await chargerEditeur().catch((e) => { console.warn('[administration] éditeur d\'article', e) })
  if (demonte) return
  if (!Editeur) { secours.value = true; return }
  editeur = new Editeur({
    el: hote.value,
    height: '420px',
    theme: theme.value === 'dark' ? 'dark' : 'light',
    initialEditType: 'wysiwyg',
    initialValue: texte.value,
    previewStyle: 'vertical',
    language: 'fr-FR',
    usageStatistics: false,
    placeholder: 'Contexte, calendrier, chiffres clés, images : ce que la fiche publique raconte du projet.',
    autofocus: false,
    toolbarItems: OUTILS,
    hooks: { addImageBlobHook: envoyerImage },
    plugins: [[sortieAuClavier, { nom: 'Article du projet', aide: 'cw-md-aide' }]],
    events: { change: () => { dernier = editeur.getMarkdown(); texte.value = dernier } },
  })
  // Il prend le focus s'il est perdu (le bouton qui l'a ouvert a disparu), jamais à qui l'a ailleurs
  if (!document.activeElement || document.activeElement === document.body) editeur.focus()
})
// Un texte posé de l'extérieur (l'assistant) remplace celui de l'éditeur
watch(texte, (v) => { if (editeur && v !== dernier) { dernier = v; editeur.setMarkdown(v) } })
// Le thème suit celui de l'administration sans recréer l'éditeur (le texte et l'historique restent)
watch(theme, (t) => hote.value?.querySelector('.toastui-editor-defaultUI')?.classList.toggle('toastui-editor-dark', t === 'dark'))
onBeforeUnmount(() => { demonte = true; editeur?.destroy(); editeur = null })
</script>

<template>
  <!-- data-op-noreplay : l'éditeur écrit dans une zone éditable que le masquage
       des champs de la mesure d'audience ne couvre pas -->
  <div id="cw-md-body" data-op-noreplay class="editeur-article">
    <Textarea
      v-if="secours"
      id="cw-markdown"
      v-model="texte"
      rows="14"
      aria-label="Article du projet, en Markdown"
      class="min-h-[300px] font-mono leading-relaxed"
      placeholder="Rédigez l'article en Markdown : # pour un titre, **gras**, - pour une liste."
    />
    <template v-else>
      <div id="cw-editor" ref="hote" />
      <p id="cw-md-aide" class="mt-2 text-sm text-pretty text-muted-foreground">Au clavier, Tab passe à la suite de la page, sauf dans une liste, où il décale l'élément, et dans un tableau, où il passe à la cellule suivante. Où que soit le curseur, Échap puis Tab sort de l'éditeur.</p>
    </template>
  </div>
</template>
