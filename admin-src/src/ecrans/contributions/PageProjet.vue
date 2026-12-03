<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Motion } from 'motion-v'
import {
  ArrowLeft01Icon, ArrowUpRight01Icon, Delete02Icon, File01Icon, Globe02Icon, Link01Icon, MoreHorizontalIcon,
  PencilEdit02Icon, Tick02Icon, ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import { couleurCategorie, nomCategorie, styleCategorie } from '@/lib/categories.js'
import { ilYA } from '@/lib/dates.js'
import { suivreLien } from '@/lib/navigation.js'
import { lienSur } from '@/lib/securite.js'
import { useTheme } from '@/lib/theme.js'
import { adresses } from './adresses.js'
import { adresseFiche, auteur, auteursEspace, donneesEspace, gestesProjet, peutModifier, vueEspace } from './projets.js'
import ApercuCarte from './ApercuCarte.vue'
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'

/* La page d'un projet, telle qu'un administrateur la relit avant de la
 * publier : son image, sa description, son emplacement sur une carte en
 * relief au style de sa catégorie, son article, ses documents. La colonne de
 * droite dit où il en est, porte les gestes permis au compte et montre son
 * repère tel qu'il paraît sur la carte. */
const props = defineProps({ id: { type: Number, required: true } })
const contexte = inject('contexte')
const naviguer = inject('naviguer')
const { store, api, toast, formatDate, carte } = contexte
const gestes = gestesProjet(contexte)
const theme = useTheme()

const projet = ref(null)
const categories = ref([])
const equipe = ref(null)
const dossiers = ref([])
const article = ref('')
const occupe = ref(false)
const conteneurCarte = ref(null)
let apercu = null
let fonds = []
let fondVille = null

const categorie = computed(() => categories.value.find((c) => c.category === projet.value?.category) || null)
const fichePublique = computed(() => (projet.value?.approved ? adresseFiche(projet.value) : null))
const modifiable = computed(() => peutModifier(store, projet.value))
const etiquettes = computed(() => {
  const t = projet.value?.tags
  return (Array.isArray(t) ? t : String(t ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean)
})
const ligne = computed(() => {
  const p = projet.value
  if (!p) return ''
  const qui = auteur(p, store, equipe.value)
  const quand = `${p.approved ? 'Ajouté' : 'Proposé'} ${ilYA(p.created_at, formatDate)}${qui ? ` par ${qui}` : ''}.`
  return `${quand} ${p.approved ? 'Visible sur la carte de l\'espace.' : 'Pas encore visible sur la carte.'}`
})

onMounted(async () => {
  const [p, cats, e] = await Promise.all([
    api.getContribution(props.id).catch(() => null),
    api.getCategories().catch(() => []),
    auteursEspace(api, store),
  ])
  if (!p) { toast('Ce projet est introuvable : il a peut-être été supprimé.', 'error'); naviguer(adresses.liste, { remplacer: true }); return }
  categories.value = cats || []
  equipe.value = e
  projet.value = p
  const [docs, md] = await Promise.all([
    api.getConsultationDossiers(p.project_name).catch(() => []),
    p.markdown_url ? fetch(p.markdown_url).then((r) => (r.ok ? r.text() : '')).catch(() => '') : '',
  ])
  dossiers.value = docs || []
  article.value = await rendreArticle(md)
  await nextTick()
  ouvrirCarte(p)
})

// L'article est rendu par MarkdownUtils, comme sur la fiche publique : HTML nettoyé
async function rendreArticle(md) {
  if (!md) return ''
  try {
    await window.MarkdownUtils.loadDeps()
    return window.MarkdownUtils.renderMarkdown(md).html
  } catch (e) {
    console.warn('[administration] rendu de l\'article', e)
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
    if (!conteneurCarte.value) return
    fonds = liste; fondVille = marque?.default_basemap || null
    apercu = await carte.createMiniMap({
      container: conteneurCarte.value,
      center: vueEspace(marque).centre,
      basemap: carte.pickBasemap(fonds, { preferred: fondVille, theme: theme.value }),
      geojson: geo,
      trackStyles: styleCategorie(categorie.value),
      fallbackColor: couleurCategorie(categorie.value, '#0B0B0C'),
      theme: theme.value,
    })
    apercu.fitTo(geo)
  } catch (e) { console.warn('[administration] carte du projet', e) }
}
// Le fond configuré de l'espace prime sur le thème, comme sur la carte publique
watch(theme, (t) => apercu?.setTheme(t, fondVille ? null : carte.pickBasemap(fonds, { theme: t })))
onBeforeUnmount(() => { apercu?.destroy(); apercu = null })

async function basculer() {
  occupe.value = true
  const publier = !projet.value.approved
  if (await gestes.publier(projet.value, publier)) projet.value = { ...projet.value, approved: publier }
  occupe.value = false
}
async function supprimer() {
  occupe.value = true
  if (await gestes.supprimer(projet.value)) naviguer(adresses.liste, { remplacer: true })
  occupe.value = false
}
const suivre = (e, adresse) => suivreLien(e, adresse, { navigate: naviguer })
</script>

<template>
  <div id="contrib-detail" class="mx-auto max-w-6xl">
    <div v-if="!projet" aria-busy="true">
      <Skeleton class="h-4 w-28" />
      <Skeleton class="mt-8 h-12 w-3/4 rounded-2xl" />
      <Skeleton class="mt-4 h-4 w-1/2" />
      <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton class="aspect-[16/9] w-full rounded-4xl" />
        <Skeleton class="hidden h-72 rounded-4xl lg:block" />
      </div>
    </div>

    <template v-else>
      <EnTete :titre="projet.project_name || 'Sans nom'" :texte="ligne">
        <template #avant>
          <a :href="adresses.liste" class="mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4" @click="suivre($event, adresses.liste)">
            <Icone :icone="ArrowLeft01Icon" /> Contributions
          </a>
          <RepereCategorie :categorie="categorie" :nom="projet.category" class="text-sm font-medium text-muted-foreground" />
        </template>
        <Button v-if="modifiable" id="sp-edit" variant="outline" size="lg" as="a" :href="adresses.modifier(projet.id)" @click="suivre($event, adresses.modifier(projet.id))">
          <Icone :icone="PencilEdit02Icon" /> Modifier
        </Button>
        <DropdownMenu v-if="modifiable || fichePublique">
          <DropdownMenuTrigger as-child>
            <Button variant="outline" size="icon-lg" aria-label="Autres actions"><Icone :icone="MoreHorizontalIcon" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-56">
            <DropdownMenuItem v-if="fichePublique" as="a" :href="fichePublique" target="_blank" rel="noopener">
              <Icone :icone="Globe02Icon" /> Voir la fiche publique
            </DropdownMenuItem>
            <DropdownMenuItem v-if="modifiable" id="sp-delete" variant="destructive" :disabled="occupe" @select="supprimer">
              <Icone :icone="Delete02Icon" /> Supprimer le projet
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </EnTete>

      <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div class="min-w-0 space-y-6">
          <Motion
            v-if="projet.cover_url"
            :initial="{ opacity: 0, scale: 0.985 }"
            :animate="{ opacity: 1, scale: 1 }"
            :transition="{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }"
          >
            <VignetteProjet :image="projet.cover_url" :categorie="categorie" grande class="sp-cover aspect-[16/9] w-full rounded-4xl ring-1 ring-foreground/5" />
          </Motion>

          <Card v-if="projet.description || lienSur(projet.official_url) || etiquettes.length">
            <CardHeader><CardTitle as="h2">Le projet</CardTitle></CardHeader>
            <CardContent class="space-y-5">
              <p v-if="projet.description" class="sp-description text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty">{{ projet.description }}</p>
              <div v-if="etiquettes.length" class="flex flex-wrap gap-1.5">
                <Badge v-for="t in etiquettes" :key="t" variant="secondary">{{ t }}</Badge>
              </div>
              <a v-if="lienSur(projet.official_url)" :href="lienSur(projet.official_url)" target="_blank" rel="noopener" class="sp-meta-item group/lien flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm transition-colors hover:bg-muted">
                <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg]:size-4"><Icone :icone="Link01Icon" /></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-xs text-muted-foreground">Site officiel du projet</span>
                  <span class="block truncate font-medium">{{ projet.official_url }}</span>
                </span>
                <Icone :icone="ArrowUpRight01Icon" class="size-4 text-muted-foreground transition-transform group-hover/lien:translate-x-0.5 group-hover/lien:-translate-y-0.5" />
              </a>
            </CardContent>
          </Card>

          <Card v-if="projet.geojson_url" class="pb-0">
            <CardHeader>
              <CardTitle as="h2">Emplacement</CardTitle>
              <CardDescription>Le tracé du projet, dans le style de sa catégorie sur la carte publique.</CardDescription>
            </CardHeader>
            <div ref="conteneurCarte" class="h-80 bg-muted sm:h-96" />
          </Card>

          <Card v-if="article">
            <CardHeader><CardTitle as="h2">Article</CardTitle></CardHeader>
            <!-- HTML nettoyé par MarkdownUtils (DOMPurify), comme sur la fiche publique -->
            <CardContent><div class="article-projet" v-html="article" /></CardContent>
          </Card>

          <Card v-if="dossiers.length">
            <CardHeader>
              <CardTitle as="h2">Documents</CardTitle>
              <CardDescription>{{ dossiers.length === 1 ? 'Un document joint' : `${dossiers.length} documents joints` }} à la fiche publique.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul class="divide-y">
                <li v-for="d in dossiers" :key="d.id">
                  <a :href="lienSur(d.pdf_url)" target="_blank" rel="noopener" class="group/doc flex items-center gap-3 py-3 text-sm">
                    <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive [&_svg]:size-4"><Icone :icone="File01Icon" /></span>
                    <span class="min-w-0 flex-1 truncate font-medium group-hover/doc:underline">{{ d.title || 'Document' }}</span>
                    <Icone :icone="ArrowUpRight01Icon" class="size-4 text-muted-foreground" />
                  </a>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <!-- Où en est le projet, et son repère tel qu'il paraît sur la carte -->
        <aside class="order-first space-y-6 lg:sticky lg:top-8 lg:order-none" aria-label="Publication du projet">
          <Card>
            <CardHeader><CardTitle as="h2">Publication</CardTitle></CardHeader>
            <CardContent>
              <Badge v-if="projet.approved" variant="success" class="adm-badge adm-badge--success h-6 px-2.5"><Icone :icone="Tick02Icon" /> Publié sur la carte</Badge>
              <Badge v-else variant="warning" class="adm-badge adm-badge--warning h-6 px-2.5">À valider</Badge>
              <p class="mt-3 text-sm text-pretty text-muted-foreground">
                <template v-if="projet.approved">Les habitants le voient sur la carte et dans les résultats de recherche.</template>
                <template v-else-if="store.isAdmin">Une fois publié, le projet apparaît sur la carte et dans les résultats de recherche.</template>
                <template v-else>Un administrateur de l'espace le relira avant de le publier sur la carte.</template>
              </p>
              <Button v-if="store.isAdmin" id="sp-toggle-approve" class="mt-5 w-full" size="lg" :variant="projet.approved ? 'outline' : 'default'" :disabled="occupe" @click="basculer">
                <template v-if="projet.approved"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</template>
                <template v-else><Icone :icone="Tick02Icon" /> Publier sur la carte</template>
              </Button>
            </CardContent>
          </Card>

          <div>
            <h2 class="px-1 text-sm font-medium">Sur la carte</h2>
            <ApercuCarte class="mt-3" :image="projet.cover_url" :categorie="categorie" :nom-categorie="projet.category" :nom="projet.project_name || ''" :description="projet.description || ''" />
            <a v-if="fichePublique" :href="fichePublique" target="_blank" rel="noopener" class="mt-3 inline-flex items-center gap-1.5 px-1 text-sm font-medium underline-offset-4 hover:underline [&_svg]:size-4">
              <Icone :icone="Globe02Icon" /> Voir la fiche publique
            </a>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
