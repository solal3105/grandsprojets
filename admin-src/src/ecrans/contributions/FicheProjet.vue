<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Check, Clock, EyeOff, FileText, Link2, Pencil, Trash2 } from 'lucide-vue-next'
import { Badge } from '@console/components/ui/badge'
import { Button } from '@console/components/ui/button'
import { Skeleton } from '@console/components/ui/skeleton'
import PanneauLateral from '@console/components/PanneauLateral.vue'
import { couleurCategorie, nomCategorie, styleCategorie } from '@console/lib/categories.js'
import { remplacerAdresse, suivreLien } from '@console/lib/navigation.js'
import { lienSur } from '@console/lib/securite.js'
import { useTheme } from '@console/lib/theme.js'
import { adresseFiche, donneesEspace, gestesProjet, peutModifier, vueEspace } from './projets.js'

/* La fiche d'un projet, en panneau : couverture, état, catégorie, dates,
 * description, emplacement sur une carte en relief au style de sa catégorie,
 * article, documents. Le pied porte les gestes permis au compte : supprimer,
 * voir la fiche publique, modifier, publier ou retirer de la carte.
 * Ouvrir une fiche met son adresse dans la barre (/admin/contributions/123/),
 * la refermer la retire. */
const id = defineModel({ type: Number, default: null })
const props = defineProps({ categories: { type: Array, default: () => [] } })
const emit = defineEmits(['modifie'])
const contexte = inject('contexte')
const { store, api, router, toast, formatDate, carte } = contexte
const gestes = gestesProjet(contexte)
const theme = useTheme()

const ouvert = computed({ get: () => id.value != null, set: (v) => { if (!v) id.value = null } })
const projet = ref(null)
const dossiers = ref([])
const article = ref('')
const occupe = ref(false)
const conteneurCarte = ref(null)
let apercu = null
let fonds = []
let fondVille = null

const categorie = computed(() => props.categories.find((c) => c.category === projet.value?.category) || null)
const fichePublique = computed(() => adresseFiche(projet.value))
const etiquettes = computed(() => {
  const t = projet.value?.tags
  return (Array.isArray(t) ? t.filter(Boolean).join(', ') : String(t ?? '')).trim()
})
const modifiable = computed(() => peutModifier(store, projet.value))

watch(id, async (n) => {
  fermerCarte()
  projet.value = null; dossiers.value = []; article.value = ''
  remplacerAdresse(n != null ? `/admin/contributions/${n}/` : '/admin/contributions/', router)
  if (n == null) return
  const p = await api.getContribution(n)
  if (id.value !== n) return
  if (!p) { toast('Ce projet est introuvable : il a peut-être été supprimé.', 'error'); id.value = null; return }
  projet.value = p
  const [docs, md] = await Promise.all([
    api.getConsultationDossiers(p.project_name).catch(() => []),
    p.markdown_url ? fetch(p.markdown_url).then((r) => (r.ok ? r.text() : '')).catch(() => '') : '',
  ])
  if (id.value !== n) return
  dossiers.value = docs || []
  article.value = await rendreArticle(md)
  await nextTick()
  ouvrirCarte(p)
}, { immediate: true })

// L'article est rendu par MarkdownUtils, comme sur la fiche publique : HTML nettoyé
async function rendreArticle(md) {
  if (!md) return ''
  try {
    await window.MarkdownUtils.loadDeps()
    return window.MarkdownUtils.renderMarkdown(md).html
  } catch (e) {
    console.warn('[admin/vue/contributions] rendu de l\'article', e)
    const p = document.createElement('p'); p.textContent = md
    return p.outerHTML
  }
}

async function ouvrirCarte(p) {
  if (!p.geojson_url || !conteneurCarte.value || !window.maplibregl) return
  try {
    const [{ marque, fonds: liste }, geo] = await Promise.all([
      donneesEspace(api, store.city),
      fetch(p.geojson_url).then((r) => { if (!r.ok) throw new Error(`tracé illisible (${r.status})`); return r.json() }),
    ])
    if (projet.value?.id !== p.id || !conteneurCarte.value) return
    fonds = liste; fondVille = marque?.default_basemap || null
    const { centre } = vueEspace(marque)
    apercu = await carte.createMiniMap({
      container: conteneurCarte.value,
      center: centre,
      basemap: carte.pickBasemap(fonds, { preferred: fondVille, theme: theme.value }),
      geojson: geo,
      trackStyles: styleCategorie(categorie.value),
      fallbackColor: couleurCategorie(categorie.value, '#0B0B0C'),
      theme: theme.value,
    })
    apercu.fitTo(geo)
  } catch (e) { console.warn('[admin/vue/contributions] carte de la fiche', e) }
}
function fermerCarte() { apercu?.destroy(); apercu = null }
// Le fond configuré de l'espace prime sur le thème, comme sur la carte publique
watch(theme, (t) => apercu?.setTheme(t, fondVille ? null : carte.pickBasemap(fonds, { theme: t })))
onBeforeUnmount(fermerCarte)

async function basculer() {
  occupe.value = true
  const publier = !projet.value.approved
  if (await gestes.publier(projet.value, publier)) { projet.value = { ...projet.value, approved: publier }; emit('modifie') }
  occupe.value = false
}
async function supprimer() {
  occupe.value = true
  if (await gestes.supprimer(projet.value)) { id.value = null; emit('modifie') }
  occupe.value = false
}
</script>

<template>
  <PanneauLateral id="contrib-detail" v-model="ouvert" :titre="projet?.project_name || 'Projet'" :sous-titre="projet ? `Proposé le ${formatDate(projet.created_at)}` : ''" large>
    <div v-if="!projet" class="space-y-4" aria-busy="true">
      <Skeleton class="h-48 w-full rounded-lg" />
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-1/2" />
    </div>

    <div v-else class="space-y-6">
      <img v-if="projet.cover_url && couvertureLisible" :src="projet.cover_url" alt="" class="sp-cover h-52 w-full rounded-lg border object-cover" @error="couvertureLisible = false">

      <div class="sp-badges flex flex-wrap items-center gap-2">
        <Badge v-if="projet.approved" variant="success" class="adm-badge adm-badge--success"><Check aria-hidden="true" /> Publié sur la carte</Badge>
        <Badge v-else variant="warning" class="adm-badge adm-badge--warning"><Clock aria-hidden="true" /> À valider</Badge>
        <Badge variant="outline" class="adm-badge adm-badge--info">
          <span class="size-2 rounded-full bg-muted-foreground" :style="couleurCategorie(categorie) ? { background: couleurCategorie(categorie) } : null" />
          {{ nomCategorie(categorie || projet.category) }}
        </Badge>
        <Badge v-if="etiquettes" variant="secondary" class="adm-badge adm-badge--neutral">{{ etiquettes }}</Badge>
      </div>

      <p v-if="projet.description" class="sp-description whitespace-pre-line text-pretty text-sm leading-relaxed text-muted-foreground">{{ projet.description }}</p>

      <a v-if="lienSur(projet.official_url)" :href="lienSur(projet.official_url)" target="_blank" rel="noopener" class="sp-meta-item flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors hover:bg-muted/50">
        <Link2 class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span class="min-w-0">
          <span class="block text-xs text-muted-foreground">Site officiel du projet</span>
          <span class="block truncate font-medium">{{ projet.official_url }}</span>
        </span>
      </a>

      <section v-if="projet.geojson_url">
        <h3 class="text-sm font-medium">Emplacement</h3>
        <div ref="conteneurCarte" class="mt-2 h-72 overflow-hidden rounded-lg border bg-muted" />
      </section>

      <section v-if="article">
        <h3 class="text-sm font-medium">Article</h3>
        <!-- HTML nettoyé par MarkdownUtils (DOMPurify), comme sur la fiche publique -->
        <div class="article-projet mt-2 rounded-lg border px-5 py-4" v-html="article" />
      </section>

      <section v-if="dossiers.length">
        <h3 class="text-sm font-medium">Documents ({{ dossiers.length }})</h3>
        <ul class="mt-2 space-y-2">
          <li v-for="d in dossiers" :key="d.id">
            <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" class="flex items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted/50">
              <FileText class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span class="min-w-0 truncate">{{ d.title || 'Document' }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>

    <template v-if="projet" #pied>
      <Button v-if="modifiable" id="sp-delete" variant="ghost" size="sm" class="-ml-2 mr-auto text-destructive hover:bg-destructive/10 hover:text-destructive" :disabled="occupe" @click="supprimer">
        <Trash2 /> Supprimer
      </Button>
      <span v-else class="mr-auto" />
      <!-- Un projet à valider n'a pas encore de fiche publique -->
      <Button v-if="fichePublique && projet.approved" variant="ghost" size="sm" as="a" :href="fichePublique" target="_blank" rel="noopener">Fiche publique</Button>
      <Button v-if="modifiable" id="sp-edit" variant="outline" size="sm" as="a" :href="`/admin/contributions/modifier/${projet.id}/`" @click="suivreLien($event, `/admin/contributions/modifier/${projet.id}/`, router)">
        <Pencil /> Modifier
      </Button>
      <Button v-if="store.isAdmin" id="sp-toggle-approve" :variant="projet.approved ? 'outline' : 'default'" size="sm" :disabled="occupe" @click="basculer">
        <template v-if="projet.approved"><EyeOff /> Retirer de la carte</template>
        <template v-else><Check /> Publier</template>
      </Button>
    </template>
  </PanneauLateral>
</template>
