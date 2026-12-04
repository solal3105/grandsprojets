<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Alert02Icon, Copy01Icon, Globe02Icon, SparklesIcon, StopIcon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import Onglets from '@/components/Onglets.vue'
import Icone from '@/components/Icone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import { estAdresseWeb, lienSur } from '@/lib/securite.js'
import { store } from '@/lib/store.js'
import { toast, confirm } from '@/lib/messages.js'

/* L'assistant de rédaction : il propose la description ou l'article d'un
 * projet à partir de ce que la fiche contient déjà (nom, catégorie, lien
 * officiel, description), et peut lire des pages publiques sur le projet
 * avant d'écrire. Le texte arrive au fil de l'eau depuis /api/ai-generate
 * (budget du jour tenu par le serveur) ; rien n'entre dans la fiche sans
 * un clic sur Insérer. */
const ouvert = defineModel('ouvert', { type: Boolean, default: false })
const cible = defineModel('cible', { type: String, default: 'description' })
const props = defineProps({
  projet: { type: Object, required: true }, // { nom, categorie, description, lien, article }
})
const emit = defineEmits(['inserer'])

const web = ref(true)
const etat = ref('repos') // repos | recherche | redaction | fini | erreur
const texte = ref('')
const sources = ref([])
const erreur = ref('')
const rendu = ref('')
let arret = null

const cibles = [
  { valeur: 'description', libelle: 'Description' },
  { valeur: 'article', libelle: 'Article' },
]
const pret = computed(() => !!props.projet.nom.trim() && !!props.projet.categorie)
// Un lien encore mal saisi n'est pas envoyé : le service le refuserait
const lien = computed(() => (estAdresseWeb(props.projet.lien) ? props.projet.lien.trim() : ''))
const enCours = computed(() => etat.value === 'recherche' || etat.value === 'redaction')
const appui = computed(() => {
  const morceaux = ['le nom', 'la catégorie']
  if (lien.value) morceaux.push('le lien officiel')
  if (cible.value === 'article' && props.projet.description.trim()) morceaux.push('la description')
  return `${morceaux.slice(0, -1).join(', ')} et ${morceaux.at(-1)}`
})
const action = computed(() => {
  if (texte.value && etat.value === 'fini') return 'Proposer une autre version'
  return cible.value === 'description' ? 'Proposer une description' : 'Rédiger l\'article'
})

// Changer de cible repart d'une page blanche
watch(cible, () => { if (!enCours.value) effacer() })
function effacer() { texte.value = ''; rendu.value = ''; sources.value = []; erreur.value = ''; etat.value = 'repos' }

// Le service cite ses sources dans le texte : on les retire, elles sont listées à part
function sansCitations(t) {
  return t
    .replace(/^[ \t]*(?!!)\[[^\]\n]+\]\(https?:\/\/[^)\n]+\)[ \t]*\n*/gm, '')
    .replace(/\s*\(\[[^\]]*\]\(https?:\/\/[^)]+\)\)/g, '')
    .replace(/\s*\[\d+\]/g, '')
    .replace(/^\n+/, '')
    .trim()
}

async function rendre() {
  if (cible.value !== 'article' || !texte.value) { rendu.value = ''; return }
  try {
    await window.MarkdownUtils.loadDeps()
    rendu.value = window.MarkdownUtils.renderMarkdown(texte.value).html
  } catch { rendu.value = '' }
}

async function lancer() {
  if (enCours.value || !pret.value) return
  effacer()
  etat.value = web.value ? 'recherche' : 'redaction'
  arret = new AbortController()
  let brut = ''
  let erreurFlux = ''
  try {
    const entetes = { 'Content-Type': 'application/json' }
    const jeton = store.session?.access_token
    if (jeton) entetes.Authorization = `Bearer ${jeton}`
    const reponse = await fetch('/api/ai-generate', {
      method: 'POST',
      headers: entetes,
      signal: arret.signal,
      body: JSON.stringify({
        project_name: props.projet.nom.trim(),
        category: props.projet.categorie,
        description: props.projet.description.trim(),
        official_url: lien.value,
        city: store.city,
        target: cible.value,
        web_search: web.value,
      }),
    })
    if (!reponse.ok) {
      const corps = await reponse.json().catch(() => ({}))
      throw new Error(corps.error || `le service a répondu ${reponse.status}`)
    }
    const lecteur = reponse.body.getReader()
    const decodeur = new TextDecoder()
    let tampon = ''
    for (;;) {
      const { done, value } = await lecteur.read()
      if (done) break
      tampon += decodeur.decode(value, { stream: true })
      const lignes = tampon.split('\n')
      tampon = lignes.pop() || ''
      for (const ligne of lignes) {
        const l = ligne.trim()
        if (!l.startsWith('data: ') || l === 'data: [DONE]') continue
        let morceau
        try { morceau = JSON.parse(l.slice(6)) } catch { continue }
        if (morceau.status === 'searching') etat.value = 'recherche'
        if (morceau.content) { etat.value = 'redaction'; brut += morceau.content; texte.value = sansCitations(brut) }
        if (morceau.sources?.length) sources.value = morceau.sources
        if (morceau.error) erreurFlux = morceau.error
      }
    }
    // Une erreur sans aucun texte remonte ; un texte partiel est gardé
    if (erreurFlux && !brut) throw new Error(erreurFlux)
    etat.value = 'fini'
  } catch (e) {
    if (e.name === 'AbortError') {
      etat.value = texte.value ? 'fini' : 'repos'
    } else {
      erreur.value = e.message || 'erreur inconnue'
      etat.value = 'erreur'
    }
  } finally {
    arret = null
    rendre()
  }
}
function arreter() { arret?.abort() }
onBeforeUnmount(arreter)

async function copier() {
  try { await navigator.clipboard.writeText(texte.value); toast('Texte copié', 'success') } catch { toast('Le texte n\'a pas pu être copié.', 'error') }
}
async function inserer() {
  const actuel = cible.value === 'description' ? props.projet.description : props.projet.article
  if (actuel.trim()) {
    const oui = await confirm({
      title: cible.value === 'description' ? 'Remplacer la description ?' : 'Remplacer l\'article ?',
      message: cible.value === 'description' ? 'La description actuelle du formulaire sera remplacée par celle de l\'assistant.' : 'L\'article actuel du formulaire sera remplacé par celui de l\'assistant.',
      confirmLabel: 'Remplacer',
    })
    if (!oui) return
  }
  emit('inserer', cible.value, texte.value)
  ouvert.value = false
}
</script>

<template>
  <PanneauLateral v-model="ouvert" titre="Assistant de rédaction" sous-titre="Il propose, vous relisez avant d'insérer.">
    <div class="space-y-6">
      <Onglets v-model="cible" :options="cibles" etiquette="Texte à rédiger" />

      <Alert v-if="!pret" variant="warning">
        <Icone :icone="Alert02Icon" />
        <AlertDescription><p>Donnez d'abord un nom et une catégorie au projet : l'assistant s'appuie dessus.</p></AlertDescription>
      </Alert>
      <template v-else>
        <p class="text-sm leading-relaxed text-pretty text-muted-foreground">
          L'assistant s'appuie sur {{ appui }} du projet.
          <template v-if="projet.lien.trim() && !lien"> Le lien officiel saisi n'est pas une adresse complète (https://…) : il n'est pas transmis.</template>
          <template v-else-if="!lien"> Ajoutez le lien officiel du projet pour un texte plus précis.</template>
        </p>
        <div class="rounded-3xl bg-muted/50 p-4">
          <ChampInterrupteur id="cp-web" v-model="web" libelle="Chercher sur le web" aide="Il lit des pages publiques sur le projet avant d'écrire : plus lent, plus précis." />
        </div>
      </template>

      <Button v-if="!enCours" size="lg" :variant="texte ? 'outline' : 'default'" class="cp-generate w-full" :disabled="!pret" @click="lancer">
        <Icone :icone="SparklesIcon" /> {{ action }}
      </Button>
      <div v-else class="flex items-center gap-3 rounded-3xl bg-muted/50 py-2 pr-2 pl-4">
        <Spinner class="text-muted-foreground" />
        <p class="flex-1 text-sm text-muted-foreground" aria-live="polite">
          {{ etat === 'recherche' ? 'Recherche sur le web…' : 'Rédaction en cours…' }}
        </p>
        <Button variant="outline" size="sm" @click="arreter"><Icone :icone="StopIcon" /> Arrêter</Button>
      </div>

      <Alert v-if="etat === 'erreur'" variant="destructive">
        <Icone :icone="Alert02Icon" />
        <AlertDescription><p>La rédaction n'a pas abouti : {{ erreur }}</p></AlertDescription>
      </Alert>

      <section v-if="texte" aria-label="Proposition de l'assistant" class="rounded-3xl px-5 py-4 ring-1 ring-foreground/10">
        <!-- HTML nettoyé par MarkdownUtils (DOMPurify) -->
        <div v-if="rendu" class="article-projet" v-html="rendu" />
        <p v-else class="text-sm leading-relaxed text-pretty whitespace-pre-wrap">{{ texte }}</p>
      </section>

      <div v-if="sources.length && !enCours">
        <h3 class="flex items-center gap-1.5 text-sm font-medium [&_svg]:size-4"><Icone :icone="Globe02Icon" /> Pages consultées</h3>
        <ul class="mt-2 space-y-1">
          <li v-for="s in sources" :key="s.url">
            <a :href="lienSur(s.url)" target="_blank" rel="noopener noreferrer" class="block truncate text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{{ s.title || s.url }}</a>
          </li>
        </ul>
      </div>
    </div>

    <template v-if="texte && !enCours" #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" @click="copier"><Icone :icone="Copy01Icon" /> Copier</Button>
      <Button class="cp-insert" @click="inserer">{{ cible === 'description' ? 'Insérer la description' : 'Insérer l\'article' }}</Button>
    </template>
  </PanneauLateral>
</template>
