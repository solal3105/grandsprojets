<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Motion } from 'motion-v'
import {
  Alert02Icon, ArrowUpRight01Icon, Clock01Icon, Delete02Icon, File01Icon, Globe02Icon, Link01Icon, Location01Icon, MoreHorizontalIcon,
  PencilEdit02Icon, RefreshIcon, Tick02Icon, ViewOffSlashIcon,
} from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { Stepper, StepperDescription, StepperIndicator, StepperItem, StepperSeparator, StepperTitle } from '@/components/ui/stepper'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import LienRetour from '@/components/LienRetour.vue'
import MiniCarte from '@/components/MiniCarte.vue'
import { couleurCategorie, nomCategorie, styleCategorie } from '@/lib/categories.js'
import { ilYA, formatDate } from '@/lib/dates.js'
import { collection, resumeTrace } from '@/lib/geo.js'
import { lienSur } from '@/lib/securite.js'
import { adresses } from './adresses.js'
import { auteursEspace } from '@/lib/espace.js'
import { adresseFiche, auteur, gestesProjet, peutModifier } from './projets.js'
import ApercuCarte from './ApercuCarte.vue'
import ContenuFiche from './ContenuFiche.vue'
import { lireTrace } from './traces.js'
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'
import { rendreMarkdown } from '@/lib/markdown.js'

/* La page d'un projet, telle qu'un administrateur la relit avant de la
 * publier : en tête, son image et son emplacement sur une carte en relief au
 * style de sa catégorie ; dessous, sa description, son article, ses
 * documents. La colonne de droite dit où il en est (proposé, puis publié),
 * porte les gestes permis au compte, dit ce que contient sa fiche (un
 * élément manquant mène à sa partie du formulaire) et montre le projet tel
 * qu'il paraît sur la carte. */
const props = defineProps({ id: { type: Number, required: true } })
const router = useRouter()

const projet = ref(null)
// La lecture du projet a échoué : ce n'est pas un projet supprimé, la page le dit
const erreur = ref('')
const categories = ref([])
const equipe = ref(null)
const dossiers = ref([])
const article = ref('')
const occupe = ref(false)
const trace = ref(null)

const categorie = computed(() => categories.value.find((c) => c.category === projet.value?.category) || null)
const fichePublique = computed(() => (projet.value?.approved ? adresseFiche(projet.value) : null))
const modifiable = computed(() => peutModifier(store, projet.value))
const etiquettes = computed(() => {
  const t = projet.value?.tags
  return (Array.isArray(t) ? t : String(t ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean)
})
// Qui l'a proposé et quand : dans les étapes de la publication, pas sous le titre
const quand = computed(() => {
  const p = projet.value
  if (!p) return ''
  const qui = auteur(p, store, equipe.value)
  // Le titre de l'étape dit déjà « Proposé » ou « Ajouté » : ici, quand et par qui
  const date = ilYA(p.created_at)
  return `${date.charAt(0).toUpperCase()}${date.slice(1)}${qui ? `, par ${qui}` : ''}.`
})

onMounted(charger)

async function charger() {
  erreur.value = ''
  const [p, cats, e] = await Promise.all([
    api.getContribution(props.id).catch((err) => { erreur.value = err.message; return null }),
    api.getCategories().catch(() => []),
    auteursEspace(),
  ])
  if (erreur.value) return
  if (!p) { toast('Ce projet est introuvable : il a peut-être été supprimé.', 'error'); router.replace(adresses.liste); return }
  categories.value = cats || []
  equipe.value = e
  projet.value = p
  chargerTrace(p)
  const [docs, md] = await Promise.all([
    api.getConsultationDossiers(p.project_name).catch(() => []),
    p.markdown_url ? fetch(p.markdown_url).then((r) => (r.ok ? r.text() : '')).catch(() => '') : '',
  ])
  dossiers.value = docs || []
  article.value = await rendreArticle(md)
}

// L'article est rendu par markdown.js, comme sur la fiche publique : HTML nettoyé
async function rendreArticle(md) {
  if (!md) return ''
  try {
    return (await rendreMarkdown(md)).html
  } catch (e) {
    console.warn('[administration] rendu de l\'article', e)
    const p = document.createElement('p'); p.textContent = md
    return p.outerHTML
  }
}

// Le tracé du projet, montré par la carte d'aperçu dès qu'il est lu
async function chargerTrace(p) {
  const entites = await lireTrace(p.geojson_url)
  if (entites.length) trace.value = collection(entites)
}

// Ce que contient la fiche publique, dans l'ordre du formulaire
const reperes = computed(() => {
  const p = projet.value
  if (!p) return []
  return [
    { cle: 'trace', libelle: 'Emplacement', ok: !!p.geojson_url, section: 'cw-sect-location', requis: true },
    { cle: 'description', libelle: 'Description', ok: !!p.description?.trim(), section: 'cw-sect-identity' },
    { cle: 'lien', libelle: 'Lien officiel', ok: !!p.official_url?.trim(), section: 'cw-sect-identity' },
    { cle: 'image', libelle: 'Image de couverture', ok: !!p.cover_url, section: 'cw-sect-visual' },
    { cle: 'article', libelle: 'Article', ok: !!article.value, section: 'cw-sect-article' },
    { cle: 'documents', libelle: 'Documents', ok: dossiers.value.length > 0, section: 'cw-sect-docs' },
  ]
})
const vers = (r) => router.push({ ...adresses.modifier(projet.value.id), hash: `#${r.section}` })

async function basculer() {
  occupe.value = true
  const publier = !projet.value.approved
  if (await gestesProjet.publier(projet.value, publier)) projet.value = { ...projet.value, approved: publier }
  occupe.value = false
}
async function supprimer() {
  occupe.value = true
  if (await gestesProjet.supprimer(projet.value)) router.replace(adresses.liste)
  occupe.value = false
}
</script>

<template>
  <div id="contrib-detail" class="mx-auto max-w-6xl">
    <EtatVide v-if="erreur" seul :icone="Alert02Icon" titre="Le projet ne s'est pas chargé" :texte="`${erreur}.`">
      <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
    </EtatVide>
    <div v-else-if="!projet" aria-busy="true">
      <Skeleton class="h-4 w-28" />
      <Skeleton class="mt-8 h-12 w-3/4 rounded-2xl" />
      <Skeleton class="mt-4 h-4 w-1/2" />
      <div class="mt-8 grid gap-4 md:grid-cols-5">
        <Skeleton class="h-64 rounded-4xl md:col-span-3 md:h-[24rem]" />
        <Skeleton class="hidden h-[24rem] rounded-4xl md:col-span-2 md:block" />
      </div>
    </div>

    <template v-else>
      <EnTete :titre="projet.project_name || 'Sans nom'">
        <template #avant>
          <LienRetour :vers="adresses.liste">Carte</LienRetour>
          <RepereCategorie :categorie="categorie" :nom="projet.category" class="mb-1.5 text-sm font-medium text-muted-foreground" />
        </template>
        <Button v-if="modifiable" id="sp-edit" variant="outline" size="lg" as-child>
          <RouterLink :to="adresses.modifier(projet.id)"><Icone :icone="PencilEdit02Icon" /> Modifier</RouterLink>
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

      <!-- En tête : l'image et l'emplacement, côte à côte -->
      <div v-if="projet.cover_url || projet.geojson_url" class="mt-8 grid gap-4 md:grid-cols-5">
        <Motion
          v-if="projet.cover_url"
          :class="projet.geojson_url ? 'md:col-span-3' : 'md:col-span-5'"
          :initial="{ opacity: 0, scale: 0.985 }"
          :animate="{ opacity: 1, scale: 1 }"
          :transition="{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }"
        >
          <VignetteProjet :image="projet.cover_url" :categorie="categorie" grande class="h-64 w-full rounded-4xl ring-1 ring-foreground/5 md:h-[24rem]" />
        </Motion>
        <Motion
          v-if="projet.geojson_url"
          :class="['relative overflow-hidden rounded-4xl ring-1 ring-foreground/5 dark:ring-foreground/10', projet.cover_url ? 'md:col-span-2' : 'md:col-span-5']"
          :initial="{ opacity: 0, scale: 0.985 }"
          :animate="{ opacity: 1, scale: 1 }"
          :transition="{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }"
        >
          <MiniCarte :geojson="trace" :styles="styleCategorie(categorie)" :couleur="couleurCategorie(categorie, '#0B0B0C')" :etiquette="`Tracé de ${projet.project_name || 'ce projet'}`" class="h-72 md:h-[24rem]" />
          <span v-if="trace" class="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium shadow-sm ring-1 ring-foreground/5 backdrop-blur-md [&_svg]:size-3.5">
            <Icone :icone="Location01Icon" /> {{ resumeTrace(trace.features) }}
          </span>
        </Motion>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div class="min-w-0 space-y-6">
          <Card v-if="projet.description || lienSur(projet.official_url) || etiquettes.length">
            <CardHeader><CardTitle as="h2">Le projet</CardTitle></CardHeader>
            <CardContent class="space-y-5">
              <p v-if="projet.description" class="text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty">{{ projet.description }}</p>
              <div v-if="etiquettes.length" class="flex flex-wrap gap-1.5">
                <Badge v-for="t in etiquettes" :key="t" variant="secondary">{{ t }}</Badge>
              </div>
              <a v-if="lienSur(projet.official_url)" :href="lienSur(projet.official_url)" target="_blank" rel="noopener" class="group/lien flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm transition-colors hover:bg-muted">
                <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg]:size-4"><Icone :icone="Link01Icon" /></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-xs text-muted-foreground">Site officiel du projet</span>
                  <span class="block truncate font-medium">{{ projet.official_url }}</span>
                </span>
                <Icone :icone="ArrowUpRight01Icon" class="size-4 text-muted-foreground transition-transform group-hover/lien:translate-x-0.5 group-hover/lien:-translate-y-0.5" />
              </a>
            </CardContent>
          </Card>

          <Card v-if="article">
            <CardHeader><CardTitle as="h2">Article</CardTitle></CardHeader>
            <!-- HTML nettoyé par markdown.js (DOMPurify), comme sur la fiche publique -->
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

        <!-- Où en est le projet, ce que contient sa fiche, et son repère tel qu'il paraît sur la carte -->
        <aside class="order-first space-y-6 lg:sticky lg:top-8 lg:order-none" aria-label="Publication du projet">
          <Card>
            <CardHeader><CardTitle as="h2">Publication</CardTitle></CardHeader>
            <CardContent>
              <Stepper :model-value="projet.approved ? 3 : 2" orientation="vertical" class="flex-col gap-0" aria-label="Étapes de la publication">
                <StepperItem :step="1" class="relative items-start gap-3 pb-5">
                  <StepperSeparator class="absolute top-8 bottom-1 left-[0.9375rem] w-0.5 rounded-full group-data-[state=completed]:bg-success/40" />
                  <StepperIndicator class="size-8 shrink-0 bg-success/12 text-success group-data-[state=completed]:bg-success/12 group-data-[state=completed]:text-success [&_svg]:size-4">
                    <Icone :icone="Tick02Icon" />
                  </StepperIndicator>
                  <div class="pt-1">
                    <StepperTitle class="text-sm font-medium">{{ projet.approved ? 'Ajouté' : 'Proposé' }}</StepperTitle>
                    <StepperDescription class="mt-0.5 text-sm text-pretty">{{ quand }}</StepperDescription>
                  </div>
                </StepperItem>
                <StepperItem :step="2" class="items-start gap-3">
                  <StepperIndicator
                    :class="['size-8 shrink-0 [&_svg]:size-4', projet.approved ? 'bg-success! text-background!' : 'bg-muted! text-foreground!']"
                  >
                    <Icone :icone="projet.approved ? Globe02Icon : Clock01Icon" />
                  </StepperIndicator>
                  <div class="pt-1">
                    <StepperTitle class="text-sm font-medium">{{ projet.approved ? 'Publié sur la carte' : 'À valider' }}</StepperTitle>
                    <StepperDescription class="mt-0.5 text-sm text-pretty">
                      <template v-if="projet.approved">Les habitants le voient sur la carte et dans les résultats de recherche.</template>
                      <template v-else-if="store.isAdmin">Une fois publié, il apparaît sur la carte et dans les résultats de recherche.</template>
                      <template v-else>Un administrateur de l'espace le relira avant de le publier sur la carte.</template>
                    </StepperDescription>
                  </div>
                </StepperItem>
              </Stepper>
              <Button v-if="store.isAdmin" id="sp-toggle-approve" class="mt-5 w-full" size="lg" :variant="projet.approved ? 'outline' : 'default'" :disabled="occupe" @click="basculer">
                <template v-if="projet.approved"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</template>
                <template v-else><Icone :icone="Tick02Icon" /> Publier sur la carte</template>
              </Button>

              <ContenuFiche :reperes="reperes" :cliquable="modifiable" class="mt-6 border-t pt-5" @aller="vers" />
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
