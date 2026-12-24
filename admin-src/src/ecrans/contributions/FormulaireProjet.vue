<script setup>
import { computed, nextTick, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  Alert02Icon, Attachment01Icon, Image02Icon, Location01Icon, News01Icon, Note01Icon, RefreshIcon, SparklesIcon,
} from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import BoutonCollant from '@/components/BoutonCollant.vue'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChoixImage from '@/components/ChoixImage.vue'
import ChoixPastilles from '@/components/ChoixPastilles.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import LienRetour from '@/components/LienRetour.vue'
import { couleurCategorie, iconeCategorie, nomCategorie } from '@/lib/categories.js'
import { useAdresseFichier } from '@/lib/fichiers.js'
import { entitesDe } from '@/lib/geo.js'
import { useGardeDepart } from '@/lib/garde.js'
import { estAdresseWeb } from '@/lib/securite.js'
import { adresses } from './adresses.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { peutModifier } from './projets.js'
import { enregistrerProjet } from './enregistrement.js'
import ApercuCarte from './ApercuCarte.vue'
import ContenuFiche from './ContenuFiche.vue'
import AssistantRedaction from './AssistantRedaction.vue'
import CarteTrace from '@/components/CarteTrace.vue'
import DocumentsProjet from './DocumentsProjet.vue'
import EditeurArticle from './EditeurArticle.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Créer ou modifier un projet, sur une seule page : le projet (nom,
 * catégorie, description, lien officiel), son emplacement, son image, son
 * article, ses documents. La colonne de droite dit ce qui manque, porte la
 * publication et l'enregistrement, et montre le projet tel qu'il paraîtra sur
 * la carte à mesure qu'on le remplit. Sur un téléphone, le bouton
 * d'enregistrement reste au bas de l'écran. Seuls le nom, la catégorie et
 * l'emplacement sont obligatoires. */
const props = defineProps({ id: { type: Number, default: null } })
const router = useRouter()

const LIMITE_DESCRIPTION = 500
const chargement = ref(true)
// La lecture du projet a échoué : ce n'est pas un projet supprimé, la page le dit
const erreurLecture = ref('')
const categories = ref([])
const espace = ref(null) // centre, zoom et fonds de la carte publique de l'espace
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
const TYPES_COUVERTURE = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' }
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
const element = (id) => document.getElementById(id)

const edition = computed(() => base.id != null)
const categorieChoisie = computed(() => categories.value.find((c) => c.category === categorie.value) || null)
const couleur = computed(() => couleurCategorie(categorieChoisie.value, '#0B0B0C'))
// Une catégorie supprimée depuis reste proposée au projet qui la porte
const choixCategories = computed(() => {
  const liste = [...categories.value]
  if (categorie.value && !categorieChoisie.value) liste.push({ category: categorie.value, absente: true })
  return liste.map((c) => ({
    valeur: c.category,
    libelle: c.absente ? `${nomCategorie(c)} (supprimée)` : nomCategorie(c),
    icone: iconeCategorie(c),
    couleur: couleurCategorie(c) || undefined,
    attrs: { 'data-cat': c.category },
  }))
})
const aUnTrace = computed(() => entites.value.length > 0 || (base.trace && !traceChange.value))
const nouvelleImage = useAdresseFichier(() => couverture.value.fichier)
const image = computed(() => nouvelleImage.value || (couverture.value.retiree ? '' : base.couverture))

const reperes = computed(() => [
  { cle: 'nom', libelle: 'Nom du projet', ok: !!nom.value.trim(), section: 'cw-sect-identity', requis: true },
  { cle: 'categorie', libelle: 'Catégorie', ok: !!categorie.value, section: 'cw-sect-identity', requis: true },
  { cle: 'trace', libelle: 'Emplacement', ok: aUnTrace.value, section: 'cw-sect-location', requis: true },
  { cle: 'description', libelle: 'Description', ok: !!description.value.trim(), section: 'cw-sect-identity' },
  { cle: 'lien', libelle: 'Lien officiel', ok: !!lien.value.trim(), section: 'cw-sect-identity' },
  { cle: 'image', libelle: 'Image de couverture', ok: !!image.value, section: 'cw-sect-visual' },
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
const retour = computed(() => (edition.value ? adresses.projet(base.id) : adresses.liste))

/* ── Chargement ── */
onMounted(charger)

async function charger() {
  erreurLecture.value = ''
  chargement.value = true
  const [cats, { marque, fonds }, projet] = await Promise.all([
    api.getCategories().catch(() => []),
    donneesEspace(),
    props.id != null ? api.getContribution(props.id).catch((e) => { erreurLecture.value = e.message; return null }) : null,
  ])
  if (erreurLecture.value) { chargement.value = false; return }
  categories.value = cats || []
  espace.value = { ...vueEspace(marque), fonds, fondVille: marque?.default_basemap || null }
  if (props.id != null) {
    if (!projet) { toast('Ce projet est introuvable : il a peut-être été supprimé.', 'error'); router.replace(adresses.liste); return }
    if (!peutModifier(store, projet)) { toast('Vous ne pouvez modifier que les projets que vous avez proposés.', 'error'); router.replace(adresses.projet(projet.id)); return }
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
  // Venu de la page du projet par un élément de sa fiche : on ouvre sa partie
  if (/^#cw-sect-[a-z]+$/.test(location.hash)) aller(location.hash.slice(1))
}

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
    api.getConsultationDossiers(p).catch(() => []),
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

useGardeDepart(() => modifie.value && !envoi.value, { title: 'Quitter sans enregistrer ?', message: 'Les changements faits sur ce projet seront perdus.' })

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
// Quitter le formulaire passe par la garde : elle demande confirmation s'il reste des changements
const annuler = () => router.push(retour.value)

function valider() {
  erreurs.nom = nom.value.trim() ? '' : 'Donnez un nom au projet.'
  erreurs.categorie = categorie.value ? '' : 'Choisissez la catégorie du projet.'
  erreurs.trace = aUnTrace.value ? '' : 'Dessinez l\'emplacement du projet sur la carte, ou importez un fichier.'
  erreurs.lien = !lien.value.trim() || estAdresseWeb(lien.value) ? '' : 'Le lien doit être une adresse web complète, qui commence par https:// ou http://.'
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
    // L'adresse suit la ligne créée, sans changer de page : une nouvelle tentative modifie ce projet
    if (base.id == null) router.replace(adresses.modifier(valeur))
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
  if (envoi.value) return
  // Rien n'a changé : rien ne s'écrit, et rien ne s'annonce comme enregistré
  if (edition.value && !modifie.value) {
    toast('Aucune modification à enregistrer : le projet reste tel quel.', 'info')
    router.push(adresses.projet(base.id))
    return
  }
  if (!valider()) return
  envoi.value = true
  echec.value = ''
  const creation = base.id == null
  const publication = store.isAdmin && publier.value !== base.approuve
  try {
    const id = await enregistrerProjet({
      nom: nom.value.trim(), categorie: categorie.value, description: description.value, lien: lien.value,
      entites: entites.value, traceChange: traceChange.value,
      couverture: couverture.value, article: article.value, articleChange: articleChange.value,
      documents: choixDocuments.value, publier: publier.value,
    }, base, fait)
    if (creation) toast(!store.isAdmin ? 'Projet proposé : il attend dans « À valider » qu\'un administrateur de l\'espace le publie. Prévenez-le, aucun message ne lui est envoyé.' : publier.value ? 'Projet publié sur la carte' : 'Projet enregistré, pas encore sur la carte', 'success')
    else toast(publication ? (publier.value ? 'Modifications enregistrées, projet publié sur la carte' : 'Modifications enregistrées, projet retiré de la carte') : 'Modifications enregistrées', 'success')
    modifie.value = false
    router.push(adresses.projet(id))
  } catch (e) {
    console.warn('[administration] enregistrement du projet', e)
    echec.value = String(e.message || 'erreur inconnue').replace(/\.$/, '')
    toast(e.message, 'error')
    // Les documents affichés suivent ce qui est vraiment en base
    if (base.id != null) documents.value = await api.getConsultationDossiers({ id: base.id, project_name: base.nom }).catch(() => documents.value)
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EtatVide v-if="erreurLecture" seul :icone="Alert02Icon" titre="Le projet ne s'est pas chargé" :texte="`${erreurLecture}. Rien n'a été modifié.`">
      <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
    </EtatVide>
    <div v-else-if="chargement" aria-busy="true">
      <Skeleton class="h-4 w-28" />
      <Skeleton class="mt-8 h-12 w-2/3 rounded-2xl" />
      <Skeleton class="mt-4 h-4 w-1/2" />
      <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="space-y-6">
          <Skeleton v-for="n in 3" :key="n" class="h-64 w-full rounded-4xl" />
        </div>
        <Skeleton class="hidden h-96 w-full rounded-4xl lg:block" />
      </div>
    </div>

    <template v-else>
      <EnTete :titre="edition ? (base.nom || 'Sans nom') : 'Nouveau projet'">
        <template #avant>
          <LienRetour :vers="retour">{{ edition ? 'Retour au projet' : 'Carte' }}</LienRetour>
        </template>
      </EnTete>

      <!-- Pas de <form> : la touche Entrée dans un champ n'enregistre (et ne publie) jamais le projet par surprise -->
      <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div class="min-w-0 space-y-6">
          <SectionFormulaire id="cw-sect-identity" :icone="Note01Icon" titre="Le projet" description="Ce que la carte et la fiche publique disent du projet.">
            <FieldGroup>
              <Field :data-invalid="erreurs.nom ? true : undefined">
                <FieldLabel for="cw-name">Nom du projet</FieldLabel>
                <Input id="cw-name" v-model="nom" type="text" maxlength="120" autocomplete="off" :aria-invalid="!!erreurs.nom" aria-describedby="cw-name-aide" class="h-11 text-base font-medium md:text-base" placeholder="Ex. : Rénovation du parc central" />
                <FieldError v-if="erreurs.nom">{{ erreurs.nom }}</FieldError>
                <FieldDescription v-else id="cw-name-aide">Affiché sur la carte et en titre de la fiche publique.</FieldDescription>
              </Field>

              <FieldSet :data-invalid="erreurs.categorie ? true : undefined" class="gap-3">
                <FieldLegend variant="label" class="mb-0">Catégorie</FieldLegend>
                <ChoixPastilles v-if="choixCategories.length" id="cw-cat-pills" v-model="categorie" :options="choixCategories" etiquette="Catégorie du projet" />
                <Alert v-else variant="warning">
                  <Icone :icone="Alert02Icon" />
                  <AlertDescription>
                    <p>
                      L'espace n'a encore aucune catégorie de projets.
                      <template v-if="store.isAdmin">
                        Créez-en une dans <RouterLink :to="adresses.categories">l'onglet Catégories</RouterLink>, puis revenez à ce projet.
                      </template>
                      <template v-else>Demandez à un administrateur de l'espace d'en créer une.</template>
                    </p>
                  </AlertDescription>
                </Alert>
                <input id="cw-category" type="hidden" :value="categorie">
                <FieldError v-if="erreurs.categorie">{{ erreurs.categorie }}</FieldError>
                <FieldDescription v-else-if="choixCategories.length">Elle donne au projet son icône et sa couleur sur la carte.</FieldDescription>
              </FieldSet>

              <Field>
                <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <FieldLabel for="cw-description">Description <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                  <Button variant="secondary" size="xs" class="cp-trigger" @click="ouvrirAssistant('description')">
                    <Icone :icone="SparklesIcon" class="text-primary" /> Rédiger avec l'assistant
                  </Button>
                </div>
                <Textarea id="cw-description" v-model="description" :maxlength="LIMITE_DESCRIPTION" aria-describedby="cw-desc-aide" class="min-h-28 leading-relaxed" placeholder="En deux ou trois phrases : ce que fait le projet, où, et pour qui." />
                <FieldDescription id="cw-desc-aide" class="flex justify-between gap-3">
                  <span>Montrée en tête de la fiche et dans les résultats de recherche.</span>
                  <span id="cw-desc-count" :class="['shrink-0 tabular-nums', description.length > LIMITE_DESCRIPTION - 50 ? 'font-medium text-warning' : '']">{{ description.length }} / {{ LIMITE_DESCRIPTION }}</span>
                </FieldDescription>
              </Field>

              <Field :data-invalid="erreurs.lien ? true : undefined">
                <FieldLabel for="cw-official-url">Lien officiel <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <Input id="cw-official-url" v-model="lien" type="url" inputmode="url" autocomplete="url" :aria-invalid="!!erreurs.lien" placeholder="https://www.ville.fr/projets/parc-central" />
                <FieldError v-if="erreurs.lien">{{ erreurs.lien }}</FieldError>
                <FieldDescription v-else>La page de référence du projet : site de la collectivité, délibération, concertation.</FieldDescription>
              </Field>
            </FieldGroup>
          </SectionFormulaire>

          <SectionFormulaire id="cw-sect-location" :icone="Location01Icon" titre="Emplacement" description="Le tracé du projet sur la carte publique : un ou plusieurs points, lignes ou zones.">
            <Alert v-if="traceIllisible && !traceChange" variant="warning" class="mb-4">
              <Icone :icone="Alert02Icon" />
              <AlertDescription><p>Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.</p></AlertDescription>
            </Alert>
            <CarteTrace v-model="entites" :espace="espace" :couleur="couleur" :invalide="!!erreurs.trace" />
            <FieldError v-if="erreurs.trace" class="mt-3">{{ erreurs.trace }}</FieldError>
          </SectionFormulaire>

          <SectionFormulaire id="cw-sect-visual" :icone="Image02Icon" titre="Image de couverture" description="Elle illustre le projet dans la liste, sur la carte et en tête de sa fiche." facultatif>
            <ChoixImage
              id="cw-cover-file"
              v-model="couverture"
              :actuelle="base.couverture"
              description="Image de couverture du projet"
              :types="TYPES_COUVERTURE"
              :max-mo="10"
              conseil="Une photo en largeur rend le mieux."
            >
              <template #apercu="{ adresse }">
                <img id="cw-cover-img" :src="adresse" alt="Image de couverture du projet" class="aspect-[16/9] w-full bg-muted object-cover">
              </template>
            </ChoixImage>
          </SectionFormulaire>

          <SectionFormulaire id="cw-sect-article" :icone="News01Icon" titre="Article" description="Le texte long de la fiche publique : contexte, calendrier, chiffres clés, images." facultatif>
            <template v-if="articleOuvert" #action>
              <Button variant="secondary" size="xs" class="cp-trigger" @click="ouvrirAssistant('article')">
                <Icone :icone="SparklesIcon" class="text-primary" /> Rédiger avec l'assistant
              </Button>
            </template>
            <EditeurArticle v-if="articleOuvert" v-model="article" :categorie="categorie" :nom="nom" />
            <div v-else class="flex flex-wrap gap-2">
              <Button id="cw-md-toggle" variant="outline" @click="articleOuvert = true">Écrire l'article</Button>
              <Button variant="secondary" class="cp-trigger" @click="ouvrirAssistant('article')">
                <Icone :icone="SparklesIcon" class="text-primary" /> Le rédiger avec l'assistant
              </Button>
            </div>
          </SectionFormulaire>

          <SectionFormulaire id="cw-sect-docs" :icone="Attachment01Icon" titre="Documents" description="Plans, délibérations, dossiers de concertation, en PDF, proposés au téléchargement sur la fiche." facultatif>
            <DocumentsProjet v-model="choixDocuments" :existants="documents" />
          </SectionFormulaire>
        </div>

        <!-- Ce qui manque, la publication, et le projet tel qu'il paraîtra sur la carte -->
        <aside class="space-y-6 lg:sticky lg:top-8 lg:-m-2 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:p-2" aria-label="Publication du projet">
          <Card id="cw-sect-publish">
            <CardHeader><CardTitle as="h2">Publication</CardTitle></CardHeader>
            <CardContent>
              <ChampInterrupteur v-if="store.isAdmin" id="cw-publish" v-model="publier" libelle="Publier sur la carte" :aide="aidePublication" />
              <p v-else class="text-sm leading-snug text-pretty text-muted-foreground">
                {{ edition && base.approuve ? 'Ce projet est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Le projet attendra dans « À valider » qu\'un administrateur de l\'espace le publie sur la carte.' }}
              </p>

              <ContenuFiche :reperes="reperes" class="mt-6 border-t pt-5" @aller="aller($event.section)" />

              <Alert v-if="echec" variant="destructive" class="mt-5">
                <Icone :icone="Alert02Icon" />
                <AlertDescription><p>{{ echec }}. Ce qui a déjà été enregistré est gardé : réessayez, seul le reste sera envoyé.</p></AlertDescription>
              </Alert>

              <div class="mt-6 hidden flex-col gap-2 lg:flex">
                <Button id="cw-submit" size="lg" class="w-full" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
                <Button variant="ghost" class="w-full" :disabled="envoi" @click="annuler">Annuler</Button>
              </div>
            </CardContent>
          </Card>

          <div>
            <h2 class="px-1 text-sm font-medium">Sur la carte</h2>
            <ApercuCarte class="mt-3" :image="image" :categorie="categorieChoisie" :nom-categorie="categorie" :nom="nom" :description="description" />
          </div>
        </aside>
      </div>

      <!-- Sur un téléphone ou une tablette, l'enregistrement reste au bas de l'écran (on annule par le lien du haut) -->
      <BoutonCollant>
        <Button size="lg" class="w-full shadow-lg" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
      </BoutonCollant>
    </template>

    <AssistantRedaction
      v-model:ouvert="assistant.ouvert"
      v-model:cible="assistant.cible"
      :projet="{ nom, categorie: categorieChoisie ? nomCategorie(categorieChoisie) : categorie, description, lien, article }"
      @inserer="inserer"
    />
  </div>
</template>
