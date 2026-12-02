<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { ArrowLeft, Check, Circle, Sparkles } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import EnTete from '@console/ui/EnTete.vue'
import Interrupteur from '@console/ui/Interrupteur.vue'
import { aide, bloc, champ, erreur, etiquette, titreBloc } from '@console/ui/classes.js'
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
    if (creation) toast(!store.isAdmin ? 'Projet proposé : un admin de l\'espace va le relire.' : publier.value ? 'Projet publié sur la carte' : 'Projet enregistré, pas encore sur la carte', 'success')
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
  <div ref="racine" class="relative mx-auto max-w-[1080px] pb-24 lg:pb-0">
    <a :href="retour" class="cw-back-link relative z-[1] inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink dark:text-white/60 dark:hover:text-white" @click="annuler">
      <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" /> {{ edition ? 'Retour au projet' : 'Contributions' }}
    </a>
    <EnTete
      class="mt-4"
      :titre="edition ? 'Modifier le projet.' : 'Nouveau projet.'"
      :suite="edition ? base.nom : ''"
      :texte="edition ? '' : store.isAdmin ? 'Le nom, la catégorie et l\'emplacement suffisent. Le reste enrichit la fiche publique du projet.' : 'Le nom, la catégorie et l\'emplacement suffisent. Un admin de l\'espace relira le projet avant de le publier sur la carte.'"
    />

    <div v-if="chargement" class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]" aria-busy="true">
      <div class="space-y-6">
        <div v-for="n in 3" :key="n" :class="[bloc, 'h-56 animate-pulse']" />
      </div>
      <div :class="[bloc, 'hidden h-80 animate-pulse lg:block']" />
    </div>

    <!-- Pas de <form> : la touche Entrée dans un champ n'enregistre (et ne publie) jamais le projet par surprise -->
    <div v-else class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <div class="min-w-0 space-y-6">
        <!-- Le projet -->
        <section id="cw-sect-identity" :class="[bloc, 'scroll-mt-6 p-5 sm:p-6']" aria-labelledby="cw-t-identity">
          <h2 id="cw-t-identity" :class="titreBloc">Le projet</h2>
          <div class="mt-5 space-y-6">
            <div>
              <label for="cw-name" :class="etiquette">Nom du projet</label>
              <input id="cw-name" v-model="nom" type="text" maxlength="120" autocomplete="off" :aria-invalid="!!erreurs.nom" aria-describedby="cw-name-aide" :class="[champ, 'mt-2 h-12 text-[16px] font-medium']" placeholder="Ex. : Rénovation du parc central">
              <p v-if="erreurs.nom" :class="erreur">{{ erreurs.nom }}</p>
              <p v-else id="cw-name-aide" :class="aide">Affiché sur la carte et en titre de la fiche publique.</p>
            </div>

            <fieldset>
              <legend :class="etiquette">Catégorie</legend>
              <div v-if="choixCategories.length" id="cw-cat-pills" class="mt-2.5 flex flex-wrap gap-2">
                <label
                  v-for="c in choixCategories"
                  :key="c.category"
                  :data-cat="c.category"
                  :class="['cw-cat-pill inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[14px] font-medium transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/30 dark:has-[:focus-visible]:ring-white/40',
                           categorie === c.category ? 'cw-cat-pill--selected border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-black/10 bg-white text-ink hover:border-black/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30']"
                >
                  <input v-model="categorie" type="radio" name="cw-categorie" :value="c.category" class="sr-only">
                  <i :class="[iconeCategorie(c), 'text-[13px]']" :style="categorie === c.category ? null : { color: couleurCategorie(c) || undefined }" aria-hidden="true" />
                  {{ nomCategorie(c) }}<span v-if="c.absente" class="font-normal opacity-70">(supprimée)</span>
                </label>
              </div>
              <p v-else class="mt-2 rounded-2xl bg-amber-soft px-4 py-3 text-[14px] text-amber-ink">
                L'espace n'a encore aucune catégorie de projets.
                <template v-if="store.isAdmin">
                  Créez-en une dans <a href="/admin/contributions/categories/" class="font-medium underline underline-offset-2" @click="suivreLien($event, '/admin/contributions/categories/', router)">l'onglet Catégories</a>, puis revenez à ce projet.
                </template>
                <template v-else>Demandez à un admin de l'espace d'en créer une.</template>
              </p>
              <input id="cw-category" type="hidden" :value="categorie">
              <p v-if="erreurs.categorie" :class="erreur">{{ erreurs.categorie }}</p>
              <p v-else-if="choixCategories.length" :class="aide">Elle donne au projet son icône et sa couleur sur la carte.</p>
            </fieldset>

            <div>
              <div class="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
                <label for="cw-description" :class="etiquette">Description <span class="font-normal text-ink-muted dark:text-white/60">(facultatif)</span></label>
                <button type="button" class="cp-trigger inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-ink-soft underline-offset-2 hover:text-ink hover:underline dark:text-white/70 dark:hover:text-white" @click="ouvrirAssistant('description')">
                  <Sparkles class="h-3.5 w-3.5" aria-hidden="true" /> Rédiger avec l'assistant
                </button>
              </div>
              <textarea id="cw-description" v-model="description" rows="4" :maxlength="LIMITE_DESCRIPTION" aria-describedby="cw-desc-aide" :class="[champ, 'mt-2 resize-y py-3 leading-relaxed']" placeholder="En deux ou trois phrases : ce que fait le projet, où, et pour qui." />
              <div id="cw-desc-aide" :class="[aide, 'flex justify-between gap-3']">
                <span>Montrée en tête de la fiche et dans les résultats de recherche.</span>
                <span id="cw-desc-count" :class="['shrink-0 tabular-nums', description.length > LIMITE_DESCRIPTION - 50 ? 'font-medium text-amber-ink' : '']">{{ description.length }} / {{ LIMITE_DESCRIPTION }}</span>
              </div>
            </div>

            <div>
              <label for="cw-official-url" :class="etiquette">Lien officiel <span class="font-normal text-ink-muted dark:text-white/60">(facultatif)</span></label>
              <input id="cw-official-url" v-model="lien" type="url" inputmode="url" autocomplete="url" :aria-invalid="!!erreurs.lien" :class="[champ, 'mt-2 h-11']" placeholder="https://www.ville.fr/projets/parc-central">
              <p v-if="erreurs.lien" :class="erreur">{{ erreurs.lien }}</p>
              <p v-else :class="aide">La page de référence du projet : site de la collectivité, délibération, concertation.</p>
            </div>
          </div>
        </section>

        <!-- Emplacement -->
        <section id="cw-sect-location" :class="[bloc, 'scroll-mt-6 p-5 sm:p-6']" aria-labelledby="cw-t-location">
          <h2 id="cw-t-location" :class="titreBloc">Emplacement</h2>
          <p :class="aide">Le tracé du projet sur la carte publique : un ou plusieurs points, lignes ou zones.</p>
          <p v-if="traceIllisible && !traceChange" class="mt-4 rounded-2xl bg-amber-soft px-4 py-3 text-[14px] text-amber-ink">
            Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.
          </p>
          <CarteTrace v-model="entites" class="mt-4" :centre="vue.centre" :zoom="vue.zoom" :couleur="couleur" :invalide="!!erreurs.trace" />
          <p v-if="erreurs.trace" :class="erreur">{{ erreurs.trace }}</p>
        </section>

        <!-- Image -->
        <section id="cw-sect-visual" :class="[bloc, 'scroll-mt-6 p-5 sm:p-6']" aria-labelledby="cw-t-visual">
          <h2 id="cw-t-visual" :class="titreBloc">Image de couverture <span class="text-[14px] font-normal tracking-normal text-ink-muted dark:text-white/60">(facultatif)</span></h2>
          <ImageCouverture v-model="couverture" class="mt-4" :actuelle="base.couverture" />
        </section>

        <!-- Article -->
        <section id="cw-sect-article" :class="[bloc, 'scroll-mt-6 p-5 sm:p-6']" aria-labelledby="cw-t-article">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="cw-t-article" :class="titreBloc">Article <span class="text-[14px] font-normal tracking-normal text-ink-muted dark:text-white/60">(facultatif)</span></h2>
              <p :class="aide">Le texte long de la fiche publique : contexte, calendrier, chiffres clés, images.</p>
            </div>
            <button v-if="articleOuvert" type="button" class="cp-trigger inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft underline-offset-2 hover:text-ink hover:underline dark:text-white/70 dark:hover:text-white" @click="ouvrirAssistant('article')">
              <Sparkles class="h-3.5 w-3.5" aria-hidden="true" /> Rédiger avec l'assistant
            </button>
          </div>
          <EditeurArticle v-if="articleOuvert" v-model="article" class="mt-4" :categorie="categorie" :nom="nom" />
          <div v-else class="mt-4 flex flex-wrap gap-2">
            <Bouton id="cw-md-toggle" variante="contour" taille="sm" @click="articleOuvert = true">Écrire l'article</Bouton>
            <Bouton variante="fantome" taille="sm" class="cp-trigger" @click="ouvrirAssistant('article')">
              <Sparkles class="h-4 w-4" aria-hidden="true" /> Le rédiger avec l'assistant
            </Bouton>
          </div>
        </section>

        <!-- Documents -->
        <section id="cw-sect-docs" :class="[bloc, 'scroll-mt-6 p-5 sm:p-6']" aria-labelledby="cw-t-docs">
          <h2 id="cw-t-docs" :class="titreBloc">Documents <span class="text-[14px] font-normal tracking-normal text-ink-muted dark:text-white/60">(facultatif)</span></h2>
          <p :class="[aide, 'mb-4']">Plans, délibérations, dossiers de concertation, en PDF.</p>
          <DocumentsProjet v-model="choixDocuments" :existants="documents" />
        </section>
      </div>

      <!-- Publication et enregistrement -->
      <aside id="cw-sect-publish" :class="[bloc, 'p-5 lg:sticky lg:top-6']" aria-labelledby="cw-t-publish">
        <h2 id="cw-t-publish" :class="titreBloc">Publication</h2>
        <div class="mt-4">
          <Interrupteur v-if="store.isAdmin" id="cw-publish" v-model="publier" libelle="Publier sur la carte" :aide="aidePublication" />
          <p v-else class="cw-notice--info text-[14px] leading-snug text-ink-soft dark:text-white/70">
            {{ edition && base.approuve ? 'Ce projet est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Un admin de l\'espace relira le projet avant de le publier sur la carte.' }}
          </p>
        </div>

        <ul class="mt-5 space-y-0.5 border-t border-line pt-4 dark:border-white/10" aria-label="Contenu de la fiche">
          <li v-for="r in reperes" :key="r.cle">
            <button type="button" class="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1 text-left text-[13px] transition-colors hover:bg-paper dark:hover:bg-white/[0.04]" @click="aller(r.section)">
              <Check v-if="r.ok" class="h-3.5 w-3.5 shrink-0 text-green-ink dark:text-green" aria-hidden="true" />
              <Circle v-else :class="['h-3.5 w-3.5 shrink-0', r.requis ? 'text-amber-ink' : 'text-ink-muted/60 dark:text-white/30']" aria-hidden="true" />
              <span :class="r.ok ? 'text-ink dark:text-white' : 'text-ink-muted dark:text-white/60'">{{ r.libelle }}</span>
              <span v-if="r.requis && !r.ok" class="ml-auto text-[12px] font-medium text-amber-ink">À remplir</span>
              <span class="sr-only">{{ r.ok ? ', rempli' : r.requis ? ', obligatoire' : ', facultatif' }}</span>
            </button>
          </li>
        </ul>

        <p v-if="echec" role="alert" class="mt-4 rounded-2xl bg-primary-light px-4 py-3 text-[13px] leading-snug text-primary-ink dark:bg-red-400/10 dark:text-red-300">
          {{ echec }}. Ce qui a déjà été enregistré est gardé : réessayez, seul le reste sera envoyé.
        </p>

        <div class="mt-5 hidden flex-col gap-2 lg:flex">
          <Bouton id="cw-submit" class="w-full" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Bouton>
          <Bouton variante="fantome" class="w-full" :disabled="envoi" @click="annuler">Annuler</Bouton>
        </div>
      </aside>

      <!-- Sur un téléphone : l'enregistrement reste à portée de pouce (on annule par le lien du haut) -->
      <div class="fixed inset-x-0 bottom-0 z-[150] border-t border-line bg-white/95 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-nuit-carte/95 lg:hidden">
        <Bouton class="w-full" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Bouton>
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
