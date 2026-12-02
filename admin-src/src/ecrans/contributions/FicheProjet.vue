<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Check, Clock, EyeOff, FileText, Link2, Pencil, Trash2 } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import Pastille from '@console/ui/Pastille.vue'
import Tiroir from '@console/ui/Tiroir.vue'
import { couleurCategorie, nomCategorie, styleCategorie } from '@console/lib/categories.js'
import { remplacerAdresse } from '@console/lib/navigation.js'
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
  <Tiroir id="contrib-detail" v-model="ouvert" :titre="projet?.project_name || 'Projet'" :sous-titre="projet ? `Proposé le ${formatDate(projet.created_at)}` : ''" large>
    <div v-if="!projet" class="space-y-4" aria-busy="true">
      <div class="h-48 animate-pulse rounded-2xl bg-black/[0.05] dark:bg-white/[0.06]" />
      <div class="h-4 w-2/3 animate-pulse rounded-full bg-black/[0.05] dark:bg-white/[0.06]" />
      <div class="h-4 w-1/2 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.05]" />
    </div>

    <div v-else class="space-y-7">
      <img v-if="projet.cover_url" :src="projet.cover_url" alt="" class="sp-cover h-52 w-full rounded-2xl object-cover ring-1 ring-inset ring-black/5">

      <div class="sp-badges flex flex-wrap items-center gap-2">
        <Pastille v-if="projet.approved" ton="valide" class="adm-badge adm-badge--success"><Check class="h-3 w-3" aria-hidden="true" /> Publié sur la carte</Pastille>
        <Pastille v-else ton="alerte" class="adm-badge adm-badge--warning"><Clock class="h-3 w-3" aria-hidden="true" /> À valider</Pastille>
        <Pastille class="adm-badge adm-badge--info">
          <span class="h-2 w-2 rounded-full bg-ink-muted" :style="couleurCategorie(categorie) ? { background: couleurCategorie(categorie) } : null" />
          {{ nomCategorie(categorie || projet.category) }}
        </Pastille>
        <Pastille v-if="etiquettes" class="adm-badge adm-badge--neutral">{{ etiquettes }}</Pastille>
      </div>

      <p v-if="projet.description" class="sp-description whitespace-pre-line text-pretty text-[15px] leading-relaxed text-ink-soft dark:text-white/75">{{ projet.description }}</p>

      <a v-if="lienSur(projet.official_url)" :href="lienSur(projet.official_url)" target="_blank" rel="noopener" class="sp-meta-item flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-[14px] transition-colors hover:bg-paper dark:border-white/10 dark:hover:bg-white/[0.04]">
        <Link2 class="h-4 w-4 shrink-0 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <span class="min-w-0">
          <span class="block text-[12px] text-ink-muted dark:text-white/60">Site officiel du projet</span>
          <span class="block truncate font-medium text-ink dark:text-white">{{ projet.official_url }}</span>
        </span>
      </a>

      <section v-if="projet.geojson_url">
        <h3 class="text-[13px] font-semibold text-ink dark:text-white">Emplacement</h3>
        <div ref="conteneurCarte" class="mt-2.5 h-72 overflow-hidden rounded-2xl bg-paper ring-1 ring-inset ring-black/5 dark:bg-white/[0.04] dark:ring-white/10" />
      </section>

      <section v-if="article">
        <h3 class="text-[13px] font-semibold text-ink dark:text-white">Article</h3>
        <!-- HTML nettoyé par MarkdownUtils (DOMPurify), comme sur la fiche publique -->
        <div class="article-projet mt-2.5 rounded-2xl border border-line px-5 py-4 dark:border-white/10" v-html="article" />
      </section>

      <section v-if="dossiers.length">
        <h3 class="text-[13px] font-semibold text-ink dark:text-white">Documents ({{ dossiers.length }})</h3>
        <ul class="mt-2.5 space-y-2">
          <li v-for="d in dossiers" :key="d.id">
            <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" class="flex items-center gap-3 rounded-xl border border-line px-4 py-2.5 text-[14px] text-ink transition-colors hover:bg-paper dark:border-white/10 dark:text-white dark:hover:bg-white/[0.04]">
              <FileText class="h-4 w-4 shrink-0 text-ink-muted dark:text-white/60" aria-hidden="true" />
              <span class="min-w-0 truncate">{{ d.title || 'Document' }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>

    <template v-if="projet" #pied>
      <Bouton v-if="modifiable" id="sp-delete" variante="danger" taille="sm" class="mr-auto -ml-2" :disabled="occupe" @click="supprimer">
        <Trash2 class="h-4 w-4" aria-hidden="true" /> Supprimer
      </Bouton>
      <span v-else class="mr-auto" />
      <!-- Un projet à valider n'a pas encore de fiche publique -->
      <Bouton v-if="fichePublique && projet.approved" variante="fantome" taille="sm" :href="fichePublique">Fiche publique</Bouton>
      <Bouton v-if="modifiable" id="sp-edit" variante="contour" taille="sm" :lien="`/admin/contributions/modifier/${projet.id}/`">
        <Pencil class="h-4 w-4" aria-hidden="true" /> Modifier
      </Bouton>
      <Bouton v-if="store.isAdmin" id="sp-toggle-approve" :variante="projet.approved ? 'contour' : 'plein'" taille="sm" :disabled="occupe" @click="basculer">
        <template v-if="projet.approved"><EyeOff class="h-4 w-4" aria-hidden="true" /> Retirer de la carte</template>
        <template v-else><Check class="h-4 w-4" aria-hidden="true" /> Publier</template>
      </Bouton>
    </template>
  </Tiroir>
</template>
