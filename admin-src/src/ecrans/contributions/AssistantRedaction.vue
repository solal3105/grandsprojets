<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { Copy, Globe, Square, Sparkles } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import Interrupteur from '@console/ui/Interrupteur.vue'
import Segments from '@console/ui/Segments.vue'
import Tiroir from '@console/ui/Tiroir.vue'
import { estAdresseWeb, lienSur } from '@console/lib/securite.js'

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
const { store, toast, confirm } = inject('contexte')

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
  <Tiroir v-model="ouvert" titre="Assistant de rédaction" sous-titre="Il propose, vous relisez avant d'insérer.">
    <div class="space-y-6">
      <Segments v-model="cible" :options="cibles" etiquette="Texte à rédiger" />

      <p v-if="!pret" class="rounded-2xl bg-amber-soft px-4 py-3 text-[14px] text-amber-ink">
        Donnez d'abord un nom et une catégorie au projet : l'assistant s'appuie dessus.
      </p>
      <template v-else>
        <p class="text-[14px] leading-relaxed text-ink-soft dark:text-white/70">
          L'assistant s'appuie sur {{ appui }} du projet.
          <template v-if="projet.lien.trim() && !lien"> Le lien officiel saisi n'est pas une adresse complète (https://…) : il n'est pas transmis.</template>
          <template v-else-if="!lien"> Ajoutez le lien officiel du projet pour un texte plus précis.</template>
        </p>
        <Interrupteur id="cp-web" v-model="web" libelle="Chercher sur le web" aide="Il lit des pages publiques sur le projet avant d'écrire : plus lent, plus précis." />
      </template>

      <Bouton v-if="!enCours" :variante="texte ? 'contour' : 'plein'" class="cp-generate w-full" :disabled="!pret" @click="lancer">
        <Sparkles class="h-4 w-4" aria-hidden="true" /> {{ action }}
      </Bouton>
      <div v-else class="flex items-center gap-3">
        <span class="h-2 w-2 animate-pulse rounded-full bg-ink dark:bg-white" aria-hidden="true" />
        <p class="flex-1 text-[14px] text-ink-soft dark:text-white/70" aria-live="polite">
          {{ etat === 'recherche' ? 'Recherche sur le web…' : 'Rédaction en cours…' }}
        </p>
        <Bouton variante="contour" taille="xs" @click="arreter"><Square class="h-3 w-3" aria-hidden="true" /> Arrêter</Bouton>
      </div>

      <p v-if="etat === 'erreur'" role="alert" class="rounded-2xl bg-primary-light px-4 py-3 text-[14px] text-primary-ink dark:bg-red-400/10 dark:text-red-300">
        La rédaction n'a pas abouti : {{ erreur }}
      </p>

      <section v-if="texte" aria-label="Proposition de l'assistant" class="rounded-2xl border border-line px-5 py-4 dark:border-white/10">
        <!-- HTML nettoyé par MarkdownUtils (DOMPurify) -->
        <div v-if="rendu" class="article-projet" v-html="rendu" />
        <p v-else class="whitespace-pre-wrap text-pretty text-[15px] leading-relaxed text-ink dark:text-white/85">{{ texte }}</p>
      </section>

      <div v-if="sources.length && !enCours">
        <h3 class="flex items-center gap-1.5 text-[13px] font-semibold text-ink dark:text-white"><Globe class="h-3.5 w-3.5" aria-hidden="true" /> Pages consultées</h3>
        <ul class="mt-2 space-y-1">
          <li v-for="s in sources" :key="s.url">
            <a :href="lienSur(s.url)" target="_blank" rel="noopener noreferrer" class="block truncate text-[13px] text-ink-soft underline-offset-2 hover:text-ink hover:underline dark:text-white/65 dark:hover:text-white">{{ s.title || s.url }}</a>
          </li>
        </ul>
      </div>
    </div>

    <template v-if="texte && !enCours" #pied>
      <Bouton variante="fantome" taille="sm" class="mr-auto -ml-2" @click="copier"><Copy class="h-4 w-4" aria-hidden="true" /> Copier</Bouton>
      <Bouton taille="sm" class="cp-insert" @click="inserer">{{ cible === 'description' ? 'Insérer la description' : 'Insérer l\'article' }}</Bouton>
    </template>
  </Tiroir>
</template>
