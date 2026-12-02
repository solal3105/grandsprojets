<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { ArrowLeft, Check, Circle, Sparkles, AlertTriangle } from 'lucide-vue-next'
import { Alert, AlertDescription } from '@console/components/ui/alert'
import { Button } from '@console/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@console/components/ui/card'
import { Input } from '@console/components/ui/input'
import { Label } from '@console/components/ui/label'
import { Skeleton } from '@console/components/ui/skeleton'
import { Textarea } from '@console/components/ui/textarea'
import ChampInterrupteur from '@console/components/ChampInterrupteur.vue'
import EnTetePage from '@console/components/EnTetePage.vue'
import { aide, erreur } from '@console/lib/formulaire.js'
import { couleurCategorie, iconeCategorie, nomCategorie } from '@console/lib/categories.js'
import { entitesDe } from '@console/lib/geo.js'
import { remplacerAdresse, suivreLien } from '@console/lib/navigation.js'
import { estAdresseWeb } from '@console/lib/securite.js'
import { donneesEspace, peutModifier, vueEspace } from './projets.js'
import { enregistrerProjet } from './enregistrement.js'
import AssistantRedaction from './AssistantRedaction.vue'
import CarteTrace from './CarteTrace.vue'
import DocumentsProjet from './DocumentsProjet.vue'
import EditeurArticle from './EditeurArticle.vue'
import ImageCouverture from './ImageCouverture.vue'

/* Créer ou modifier un projet, sur une seule page comme l'ancien écran : le
 * projet (nom, catégorie, description, lien officiel), son emplacement, son
 * image, son article, ses documents. La colonne de droite dit ce qui manque
 * et porte la publication et l'enregistrement ; sur un téléphone, le bouton
 * d'enregistrement reste en bas de l'écran. Seuls le nom, la catégorie et
 * l'emplacement sont obligatoires. */
const props = defineProps({ id: { type: Number, default: null } })
const contexte = inject('contexte')
const { store, api, router, toast, confirm } = contexte

const LIMITE_DESCRIPTION = 500
const chargement = ref(true)
const categories = ref([])
const vue = ref(null) // centre et zoom de la carte de l'espace
const base = reactive({ id: props.id, nom: '', approuve: false, trace: false, couverture: '', article: false })
const traceIllisible = ref(false)

// Ce que montre le formulaire
const nom = ref('')
const categorie = ref('')
const description = ref('')
const lien = ref('')
// shallowRef : un tracé importé peut compter des centaines de milliers de points, Vue n'a pas à les suivre un par un
const entites = shallowRef([])
const traceChange = ref(false)
const couverture = ref({ fichier: null, retiree: false })
const article = ref('')
const articleChange = ref(false)
const articleOuvert = ref(false)
const documents = ref([])
const choixDocuments = ref({ retires: [], nouveaux: [] })
const publier = ref(store.isAdmin)

const erreurs = reactive({ nom: '', categorie: '', trace: '', lien: '' })
const envoi = ref(false)
const echec = ref('')
const modifie = ref(false)
const assistant = reactive({ ouvert: false, cible: 'description' })
const racine = ref(null)
const element = (id) => racine.value?.getRootNode()?.getElementById(id)

const edition = computed(() => base.id != null)
const categorieChoisie = computed(() => categories.value.find((c) => c.category === categorie.value) || null)
const couleur = computed(() => couleurCategorie(categorieChoisie.value, '#0B0B0C'))
// Une catégorie supprimée depuis reste proposée au projet qui la porte
const choixCategories = computed(() => {
  const liste = [...categories.value]
  if (categorie.value && !categorieChoisie.value) liste.push({ category: categorie.value, absente: true })
  return liste
})
const aUnTrace = computed(() => entites.value.length > 0 || (base.trace && !traceChange.value))

const reperes = computed(() => [
  { cle: 'nom', libelle: 'Nom du projet', ok: !!nom.value.trim(), section: 'cw-sect-identity', requis: true },
  { cle: 'categorie', libelle: 'Catégorie', ok: !!categorie.value, section: 'cw-sect-identity', requis: true },
  { cle: 'trace', libelle: 'Emplacement', ok: aUnTrace.value, section: 'cw-sect-location', requis: true },
  { cle: 'description', libelle: 'Description', ok: !!description.value.trim(), section: 'cw-sect-identity' },
  { cle: 'lien', libelle: 'Lien officiel', ok: !!lien.value.trim(), section: 'cw-sect-identity' },
  { cle: 'image', libelle: 'Image de couverture', ok: !!couverture.value.fichier || (!!base.couverture && !couverture.value.retiree), section: 'cw-sect-visual' },
  { cle: 'article', libelle: 'Article', ok: !!article.value.trim(), section: 'cw-sect-article' },
  { cle: 'documents', libelle: 'Documents', ok: documents.value.length - choixDocuments.value.retires.length + choixDocuments.value.nouveaux.length > 0, section: 'cw-sect-docs' },
])
const libelleEnvoi = computed(() => {
  if (!store.isAdmin) return edition.value ? 'Enregistrer les modifications' : 'Proposer le projet'
  if (!edition.value) return publier.value ? 'Publier le projet' : 'Enregistrer sans publier'
  if (publier.value === base.approuve) return 'Enregistrer les modifications'
  return publier.value ? 'Enregistrer et publier' : 'Enregistrer et retirer de la carte'
})
const aidePublication = computed(() => {
  if (publier.value) return edition.value && base.approuve ? 'Le projet est sur la carte publique. Vos modifications y paraissent dès l\'enregistrement.' : 'Le projet paraîtra sur la carte publique dès l\'enregistrement.'
  return 'Le projet reste à valider : il n\'apparaît pas sur la carte publique.'
})
const retour = computed(() => (edition.value ? `/admin/contributions/${base.id}/` : '/admin/contributions/'))

/* ── Chargement ── */
onMounted(async () => {
  const [cats, { marque }, projet] = await Promise.all([
    api.getCategories().catch(() => []),
    donneesEspace(api, store.city),
    props.id != null ? api.getContribution(props.id).catch(() => null) : null,
  ])
  categories.value = cats || []
  vue.value = vueEspace(marque)
  if (props.id != null) {
    if (!projet) { toast('Ce projet est introuvable : il a peut-être été supprimé.', 'error'); router.navigate('/admin/contributions/', { replace: true }); return }
    if (!peutModifier(store, projet)) { toast('Vous ne pouvez modifier que les projets que vous avez proposés.', 'error'); router.navigate(`/admin/contributions/${projet.id}/`, { replace: true }); return }
    await remplir(projet)
  } else if (categories.value.length === 1) {
    categorie.value = categories.value[0].category
  }
  chargement.value = false
  // Le remplissage n'est pas un changement : on repart de zéro une fois la page posée
  await nextTick()
  traceChange.value = false
  articleChange.value = false
  modifie.value = false
})

async function remplir(p) {
  Object.assign(base, { nom: p.project_name || '', approuve: !!p.approved, trace: !!p.geojson_url, couverture: p.cover_url || '', article: !!p.markdown_url })
  nom.value = p.project_name || ''
  categorie.value = p.category || ''
  description.value = p.description || ''
  lien.value = p.official_url || ''
  publier.value = !!p.approved
  const [geo, md, docs] = await Promise.all([
    p.geojson_url ? fetch(p.geojson_url).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null,
    p.markdown_url ? fetch(p.markdown_url).then((r) => (r.ok ? r.text() : null)).catch(() => null) : '',
    api.getConsultationDossiers(p.project_name).catch(() => []),
  ])
  entites.value = entitesDe(geo)
  traceIllisible.value = !!p.geojson_url && !entites.value.length
  if (md === null) toast('L\'article actuel n\'a pas pu être lu. Il reste en place tant que vous ne l\'écrivez pas à nouveau.', 'warning')
  article.value = md || ''
  articleOuvert.value = !!article.value
  documents.value = docs || []
}

/* ── Suivi des changements ── */
watch([nom, categorie, description, lien, couverture, choixDocuments, publier], () => { modifie.value = true }, { deep: true })
watch(entites, () => { traceChange.value = true; modifie.value = true })
watch(article, () => { articleChange.value = true; modifie.value = true })
// Une erreur s'efface dès qu'on corrige le champ
watch(nom, (v) => { if (v.trim()) erreurs.nom = '' })
watch(categorie, (v) => { if (v) erreurs.categorie = '' })
watch(aUnTrace, (v) => { if (v) erreurs.trace = '' })
watch(lien, () => { erreurs.lien = '' })

function avantDeQuitter(e) { if (modifie.value && !envoi.value) { e.preventDefault(); e.returnValue = '' } }
window.addEventListener('beforeunload', avantDeQuitter)
onBeforeUnmount(() => window.removeEventListener('beforeunload', avantDeQuitter))

/* ── Gestes ── */
function aller(section) {
  element(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function ouvrirAssistant(cible) { assistant.cible = cible; assistant.ouvert = true }
function inserer(cible, texte) {
  if (cible === 'description') {
    description.value = texte.slice(0, LIMITE_DESCRIPTION)
    toast('Description insérée : relisez-la avant d\'enregistrer.', 'success')
    aller('cw-sect-identity')
  } else {
    article.value = texte
    articleOuvert.value = true
    toast('Article inséré : relisez-le avant d\'enregistrer.', 'success')
    nextTick(() => aller('cw-sect-article'))
  }
}
async function annuler(e) {
  e?.preventDefault()
  if (modifie.value && !(await confirm({ title: 'Quitter sans enregistrer ?', message: 'Les changements faits sur ce projet seront perdus.', confirmLabel: 'Quitter', danger: true }))) return
  modifie.value = false
  router.navigate(retour.value)
}

function valider() {
  erreurs.nom = nom.value.trim() ? '' : 'Donnez un nom au projet.'
  erreurs.categorie = categorie.value ? '' : 'Choisissez la catégorie du projet.'
  erreurs.trace = aUnTrace.value ? '' : 'Dessinez l\'emplacement du projet sur la carte, ou importez un fichier.'
  erreurs.lien = !lien.value.trim() || estAdresseWeb(lien.value) ? '' : 'Le lien doit être une adresse web complète, qui commence par https://'
  const premier = [['nom', 'cw-name'], ['categorie', 'cw-cat-pills'], ['lien', 'cw-official-url'], ['trace', 'cw-sect-location']].find(([c]) => erreurs[c])
  if (!premier) return true
  // Un seul message pour tout ce qui manque, le détail est sous chaque champ
  const manque = [['nom', 'le nom'], ['categorie', 'la catégorie'], ['trace', 'l\'emplacement']].filter(([c]) => erreurs[c]).map(([, mot]) => mot)
  toast(manque.length > 1 ? `Il manque ${manque.slice(0, -1).join(', ')} et ${manque.at(-1)} du projet.` : erreurs[premier[0]], 'error')
  const el = element(premier[1])
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const champFautif = el?.tagName === 'INPUT' ? el : el?.querySelector('input:not([type="hidden"]):not([type="file"])')
  champFautif?.focus({ preventScroll: true })
  return false
}

function fait(etape, valeur) {
  if (etape === 'ligne') {
    if (base.id == null) remplacerAdresse(`/admin/contributions/modifier/${valeur}/`, router)
    Object.assign(base, { id: valeur, nom: nom.value.trim() })
  }
  if (etape === 'trace') { traceChange.value = false; base.trace = true }
  if (etape === 'couverture') { base.couverture = valeur || ''; couverture.value = { fichier: null, retiree: false } }
  if (etape === 'article') { articleChange.value = false; base.article = !!valeur }
  if (etape === 'retire') {
    documents.value = documents.value.filter((d) => d.id !== valeur)
    choixDocuments.value = { ...choixDocuments.value, retires: choixDocuments.value.retires.filter((d) => d.id !== valeur) }
  }
  if (etape === 'document') choixDocuments.value = { ...choixDocuments.value, nouveaux: choixDocuments.value.nouveaux.filter((d) => d.cle !== valeur) }
  if (etape === 'publication') base.approuve = valeur
}

async function enregistrer() {
  if (envoi.value || !valider()) return
  envoi.value = true
  echec.value = ''
  const creation = base.id == null
  const publication = store.isAdmin && publier.value !== base.approuve
  try {
    const id = await enregistrerProjet({ api, store }, {
      nom: nom.value.trim(), categorie: categorie.value, description: description.value, lien: lien.value,
      entites: entites.value, traceChange: traceChange.value,
      couverture: couverture.value, article: article.value, articleChange: articleChange.value,
      documents: choixDocuments.value, publier: publier.value,
    }, base, fait)
    if (creation) toast(!store.isAdmin ? 'Projet proposé : un administrateur de l\'espace va le relire.' : publier.value ? 'Projet publié sur la carte' : 'Projet enregistré, pas encore sur la carte', 'success')
    else toast(publication ? (publier.value ? 'Modifications enregistrées, projet publié sur la carte' : 'Modifications enregistrées, projet retiré de la carte') : 'Modifications enregistrées', 'success')
    modifie.value = false
    router.navigate(`/admin/contributions/${id}/`)
  } catch (e) {
    console.warn('[admin/vue/contributions] enregistrement', e)
    echec.value = e.message
    toast(e.message, 'error')
    // Les documents affichés suivent ce qui est vraiment en base
    if (base.id != null) documents.value = await api.getConsultationDossiers(base.nom).catch(() => documents.value)
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div ref="racine" class="mx-auto max-w-6xl pb-24 lg:pb-0">
    <a :href="retour" class="cw-back-link inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground" @click="annuler">
      <ArrowLeft class="size-4" aria-hidden="true" /> {{ edition ? 'Retour au projet' : 'Contributions' }}
    </a>
    <EnTetePage
      class="mt-3"
      :titre="edition ? `Modifier ${base.nom || 'le projet'}` : 'Nouveau projet'"
      :texte="edition ? '' : store.isAdmin ? 'Le nom, la catégorie et l\'emplacement suffisent. Le reste enrichit la fiche publique du projet.' : 'Le nom, la catégorie et l\'emplacement suffisent. Un administrateur de l\'espace relira le projet avant de le publier sur la carte.'"
    />

    <div v-if="chargement" class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]" aria-busy="true">
      <div class="space-y-6">
        <Skeleton v-for="n in 3" :key="n" class="h-56 w-full rounded-xl" />
      </div>
      <Skeleton class="hidden h-80 w-full rounded-xl lg:block" />
    </div>

    <!-- Pas de <form> : la touche Entrée dans un champ n'enregistre (et ne publie) jamais le projet par surprise -->
    <div v-else class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <div class="min-w-0 space-y-6">
        <!-- Le projet -->
        <Card id="cw-sect-identity" as="section" class="scroll-mt-6" aria-labelledby="cw-t-identity">
          <CardHeader>
            <CardTitle as="h2" id="cw-t-identity">Le projet</CardTitle>
          </CardHeader>
          <CardContent class="space-y-6">
            <div>
              <Label for="cw-name">Nom du projet</Label>
              <Input id="cw-name" v-model="nom" type="text" maxlength="120" autocomplete="off" :aria-invalid="!!erreurs.nom" aria-describedby="cw-name-aide" class="mt-2 font-medium" placeholder="Ex. : Rénovation du parc central" />
              <p v-if="erreurs.nom" :class="erreur">{{ erreurs.nom }}</p>
              <p v-else id="cw-name-aide" :class="aide">Affiché sur la carte et en titre de la fiche publique.</p>
            </div>

            <fieldset>
              <legend class="text-sm font-medium leading-none">Catégorie</legend>
              <div v-if="choixCategories.length" id="cw-cat-pills" class="mt-3 flex flex-wrap gap-2">
                <label
                  v-for="c in choixCategories"
                  :key="c.category"
                  :data-cat="c.category"
                  :class="['cw-cat-pill inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium shadow-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                           categorie === c.category ? 'cw-cat-pill--selected border-primary bg-primary text-primary-foreground' : 'border-input bg-background hover:bg-accent hover:text-accent-foreground']"
                >
                  <input v-model="categorie" type="radio" name="cw-categorie" :value="c.category" class="sr-only">
                  <i :class="[iconeCategorie(c), 'text-xs']" :style="categorie === c.category ? null : { color: couleurCategorie(c) || undefined }" aria-hidden="true" />
                  {{ nomCategorie(c) }}<span v-if="c.absente" class="font-normal opacity-70">(supprimée)</span>
                </label>
              </div>
              <Alert v-else variant="warning" class="mt-3">
                <AlertTriangle />
                <AlertDescription>
                  <p>
                    L'espace n'a encore aucune catégorie de projets.
                    <template v-if="store.isAdmin">
                      Créez-en une dans <a href="/admin/contributions/categories/" class="font-medium underline underline-offset-4" @click="suivreLien($event, '/admin/contributions/categories/', router)">l'onglet Catégories</a>, puis revenez à ce projet.
                    </template>
                    <template v-else>Demandez à un administrateur de l'espace d'en créer une.</template>
                  </p>
                </AlertDescription>
              </Alert>
              <input id="cw-category" type="hidden" :value="categorie">
              <p v-if="erreurs.categorie" :class="erreur">{{ erreurs.categorie }}</p>
              <p v-else-if="choixCategories.length" :class="aide">Elle donne au projet son icône et sa couleur sur la carte.</p>
            </fieldset>

            <div>
              <div class="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
                <Label for="cw-description">Description <span class="font-normal text-muted-foreground">(facultatif)</span></Label>
                <Button variant="link" size="sm" class="cp-trigger h-auto p-0 text-muted-foreground hover:text-foreground" @click="ouvrirAssistant('description')">
                  <Sparkles /> Rédiger avec l'assistant
                </Button>
              </div>
              <Textarea id="cw-description" v-model="description" rows="4" :maxlength="LIMITE_DESCRIPTION" aria-describedby="cw-desc-aide" class="mt-2 resize-y leading-relaxed" placeholder="En deux ou trois phrases : ce que fait le projet, où, et pour qui." />
              <div id="cw-desc-aide" :class="[aide, 'flex justify-between gap-3']">
                <span>Montrée en tête de la fiche et dans les résultats de recherche.</span>
                <span id="cw-desc-count" :class="['shrink-0 tabular-nums', description.length > LIMITE_DESCRIPTION - 50 ? 'font-medium text-warning' : '']">{{ description.length }} / {{ LIMITE_DESCRIPTION }}</span>
              </div>
            </div>

            <div>
              <Label for="cw-official-url">Lien officiel <span class="font-normal text-muted-foreground">(facultatif)</span></Label>
              <Input id="cw-official-url" v-model="lien" type="url" inputmode="url" autocomplete="url" :aria-invalid="!!erreurs.lien" class="mt-2" placeholder="https://www.ville.fr/projets/parc-central" />
              <p v-if="erreurs.lien" :class="erreur">{{ erreurs.lien }}</p>
              <p v-else :class="aide">La page de référence du projet : site de la collectivité, délibération, concertation.</p>
            </div>
          </CardContent>
        </Card>

        <!-- Emplacement -->
        <Card id="cw-sect-location" as="section" class="scroll-mt-6" aria-labelledby="cw-t-location">
          <CardHeader>
            <CardTitle as="h2" id="cw-t-location">Emplacement</CardTitle>
            <CardDescription>Le tracé du projet sur la carte publique : un ou plusieurs points, lignes ou zones.</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert v-if="traceIllisible && !traceChange" variant="warning" class="mb-4">
              <AlertTriangle />
              <AlertDescription><p>Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.</p></AlertDescription>
            </Alert>
            <CarteTrace v-model="entites" :centre="vue.centre" :zoom="vue.zoom" :couleur="couleur" :invalide="!!erreurs.trace" />
            <p v-if="erreurs.trace" :class="erreur">{{ erreurs.trace }}</p>
          </CardContent>
        </Card>

        <!-- Image -->
        <Card id="cw-sect-visual" as="section" class="scroll-mt-6" aria-labelledby="cw-t-visual">
          <CardHeader>
            <CardTitle as="h2" id="cw-t-visual">Image de couverture <span class="text-sm font-normal text-muted-foreground">(facultatif)</span></CardTitle>
          </CardHeader>
          <CardContent>
            <ImageCouverture v-model="couverture" :actuelle="base.couverture" />
          </CardContent>
        </Card>

        <!-- Article -->
        <Card id="cw-sect-article" as="section" class="scroll-mt-6" aria-labelledby="cw-t-article">
          <CardHeader class="flex-row flex-wrap items-start justify-between gap-3">
            <div class="space-y-1.5">
              <CardTitle as="h2" id="cw-t-article">Article <span class="text-sm font-normal text-muted-foreground">(facultatif)</span></CardTitle>
              <CardDescription>Le texte long de la fiche publique : contexte, calendrier, chiffres clés, images.</CardDescription>
            </div>
            <Button v-if="articleOuvert" variant="link" size="sm" class="cp-trigger h-auto p-0 text-muted-foreground hover:text-foreground" @click="ouvrirAssistant('article')">
              <Sparkles /> Rédiger avec l'assistant
            </Button>
          </CardHeader>
          <CardContent>
            <EditeurArticle v-if="articleOuvert" v-model="article" :categorie="categorie" :nom="nom" />
            <div v-else class="flex flex-wrap gap-2">
              <Button id="cw-md-toggle" variant="outline" size="sm" @click="articleOuvert = true">Écrire l'article</Button>
              <Button variant="ghost" size="sm" class="cp-trigger" @click="ouvrirAssistant('article')">
                <Sparkles /> Le rédiger avec l'assistant
              </Button>
            </div>
          </CardContent>
        </Card>

        <!-- Documents -->
        <Card id="cw-sect-docs" as="section" class="scroll-mt-6" aria-labelledby="cw-t-docs">
          <CardHeader>
            <CardTitle as="h2" id="cw-t-docs">Documents <span class="text-sm font-normal text-muted-foreground">(facultatif)</span></CardTitle>
            <CardDescription>Plans, délibérations, dossiers de concertation, en PDF.</CardDescription>
          </CardHeader>
          <CardContent>
            <DocumentsProjet v-model="choixDocuments" :existants="documents" />
          </CardContent>
        </Card>
      </div>

      <!-- Publication et enregistrement -->
      <Card id="cw-sect-publish" as="aside" class="lg:sticky lg:top-6" aria-labelledby="cw-t-publish">
        <CardHeader class="pb-4">
          <CardTitle as="h2" id="cw-t-publish">Publication</CardTitle>
        </CardHeader>
        <CardContent>
          <ChampInterrupteur v-if="store.isAdmin" id="cw-publish" v-model="publier" libelle="Publier sur la carte" :aide="aidePublication" />
          <p v-else class="cw-notice--info text-sm leading-snug text-muted-foreground">
            {{ edition && base.approuve ? 'Ce projet est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Un administrateur de l\'espace relira le projet avant de le publier sur la carte.' }}
          </p>

          <ul class="mt-5 space-y-0.5 border-t pt-4" aria-label="Contenu de la fiche">
            <li v-for="r in reperes" :key="r.cle">
              <button type="button" class="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" @click="aller(r.section)">
                <Check v-if="r.ok" class="size-4 shrink-0 text-success" aria-hidden="true" />
                <Circle v-else :class="['size-4 shrink-0', r.requis ? 'text-warning' : 'text-muted-foreground/50']" aria-hidden="true" />
                <span :class="r.ok ? '' : 'text-muted-foreground'">{{ r.libelle }}</span>
                <span v-if="r.requis && !r.ok" class="ml-auto text-xs font-medium text-warning">À remplir</span>
                <span class="sr-only">{{ r.ok ? ', rempli' : r.requis ? ', obligatoire' : ', facultatif' }}</span>
              </button>
            </li>
          </ul>

          <Alert v-if="echec" variant="destructive" class="mt-4">
            <AlertTriangle />
            <AlertDescription><p>{{ echec }}. Ce qui a déjà été enregistré est gardé : réessayez, seul le reste sera envoyé.</p></AlertDescription>
          </Alert>

          <div class="mt-5 hidden flex-col gap-2 lg:flex">
            <Button id="cw-submit" class="w-full" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
            <Button variant="ghost" class="w-full" :disabled="envoi" @click="annuler">Annuler</Button>
          </div>
        </CardContent>
      </Card>

      <!-- Sur un téléphone : l'enregistrement reste à portée de pouce (on annule par le lien du haut) -->
      <div class="fixed inset-x-0 bottom-0 z-[150] border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <Button class="w-full" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
      </div>
    </div>

    <AssistantRedaction
      v-model:ouvert="assistant.ouvert"
      v-model:cible="assistant.cible"
      :projet="{ nom, categorie: categorieChoisie ? nomCategorie(categorieChoisie) : categorie, description, lien, article }"
      @inserer="inserer"
    />
  </div>
</template>
