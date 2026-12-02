<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { champ } from '@console/ui/classes.js'
import { useTheme } from '@console/lib/theme.js'

/* L'article d'un projet, rédigé avec mise en forme dans l'éditeur Toast UI
 * (le même que l'ancien écran, chargé par la page). Une image collée ou
 * déposée part tout de suite dans le stockage, l'article garde son adresse.
 * Sans l'éditeur, un simple champ de texte en Markdown prend sa place. */
const texte = defineModel({ type: String, default: '' })
const props = defineProps({
  categorie: { type: String, default: '' },
  nom: { type: String, default: '' },
})
const { api, toast } = inject('contexte')
const theme = useTheme()
const hote = ref(null)
const secours = ref(false)
let editeur = null
let dernier = texte.value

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
    console.warn('[admin/vue/contributions] image de l\'article', e)
    toast(`L'image n'a pas pu être ajoutée à l'article : ${e?.message || 'erreur inconnue'}`, 'error')
  }
}

onMounted(() => {
  const Editeur = window.toastui?.Editor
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
    toolbarItems: OUTILS,
    hooks: { addImageBlobHook: envoyerImage },
    events: { change: () => { dernier = editeur.getMarkdown(); texte.value = dernier } },
  })
})
// Un texte posé de l'extérieur (l'assistant) remplace celui de l'éditeur
watch(texte, (v) => { if (editeur && v !== dernier) { dernier = v; editeur.setMarkdown(v) } })
// Le thème suit celui de l'administration sans recréer l'éditeur (le texte et l'historique restent)
watch(theme, (t) => hote.value?.querySelector('.toastui-editor-defaultUI')?.classList.toggle('toastui-editor-dark', t === 'dark'))
onBeforeUnmount(() => { editeur?.destroy(); editeur = null })
</script>

<template>
  <!-- data-op-noreplay : l'éditeur écrit dans une zone éditable que le masquage
       des champs de la mesure d'audience ne couvre pas -->
  <div id="cw-md-body" data-op-noreplay class="editeur-article">
    <textarea
      v-if="secours"
      id="cw-markdown"
      v-model="texte"
      rows="14"
      aria-label="Article du projet, en Markdown"
      :class="[champ, 'min-h-[300px] py-3 font-mono text-[14px] leading-relaxed']"
      placeholder="Rédigez l'article en Markdown : # pour un titre, **gras**, - pour une liste."
    />
    <div v-else id="cw-editor" ref="hote" />
  </div>
</template>
