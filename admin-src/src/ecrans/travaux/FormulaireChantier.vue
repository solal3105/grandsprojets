<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { Alert02Icon, Calendar03Icon, Location01Icon, Note01Icon, PaintBoardIcon, ViewIcon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import CarteTrace from '@/components/CarteTrace.vue'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChoixIcone from '@/components/ChoixIcone.vue'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import LienRetour from '@/components/LienRetour.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { collection, entitesDe } from '@/lib/geo.js'
import { couleurDonnee } from '@/lib/presentation.js'
import { adresses } from './adresses.js'
import { COULEUR_CHANTIER, ETATS, ICONE_CHANTIER } from './etat.js'

/* Créer ou modifier un chantier, sur une seule page : ce que la carte en
 * dit, son avancement et ses dates, son emplacement, son icône et, pour un
 * administrateur, sa publication. Le nom et l'emplacement sont obligatoires :
 * sans tracé, un chantier n'a pas de place sur la carte (la base le refuse).
 * La barre du bas porte l'enregistrement : toujours là pour un nouveau
 * chantier, dès le premier changement pour un chantier existant. */
const props = defineProps({
  id: { type: String, default: null },
  reglages: { type: Object, default: null },
})
const { store, api, toast, confirm } = inject('contexte')
const naviguer = inject('naviguer')

const chargement = ref(true)
const espace = ref(null)
// Ce qui est déjà enregistré
const base = reactive({ id: props.id, nom: '', approuve: false, trace: '' })
let origine = null
const traceIllisible = ref(false)

// Ce que montre le formulaire
const VIDE = { nom: '', nature: '', localisation: '', description: '', etat: 'en_cours', debut: '', fin: '', icone: ICONE_CHANTIER, publier: store.isAdmin }
const f = reactive({ ...VIDE })
// shallowRef : un tracé importé peut compter des centaines de milliers de points
const entites = shallowRef([])
const traceChange = ref(false)
const modifie = ref(false)
const erreurs = reactive({ nom: '', dates: '', trace: '' })
const envoi = ref(false)
const racine = ref(null)
const element = (id) => racine.value?.getRootNode()?.getElementById(id)

const edition = computed(() => base.id != null)
const couleur = computed(() => couleurDonnee(props.reglages?.color, COULEUR_CHANTIER))
const aUnTrace = computed(() => entites.value.length > 0 || (!!base.trace && !traceChange.value))
const libelleEnvoi = computed(() => {
  if (!store.isAdmin) return edition.value ? 'Enregistrer' : 'Proposer le chantier'
  if (!edition.value) return f.publier ? 'Publier le chantier' : 'Enregistrer sans publier'
  if (f.publier === base.approuve) return 'Enregistrer'
  return f.publier ? 'Enregistrer et publier' : 'Enregistrer et retirer de la carte'
})
const aidePublication = computed(() => {
  if (!f.publier) return 'Le chantier reste à valider : il n\'apparaît pas sur la carte publique.'
  return edition.value && base.approuve ? 'Le chantier est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Le chantier paraîtra sur la carte publique dès l\'enregistrement.'
})

/* ── Chargement ── */
onMounted(async () => {
  const [{ marque, fonds }, chantier] = await Promise.all([
    donneesEspace(api, store.city),
    props.id ? api.getTravauxItem(props.id).catch(() => null) : null,
  ])
  espace.value = { ...vueEspace(marque), fonds, fondVille: marque?.default_basemap || null }
  if (props.id) {
    if (!chantier) { toast('Ce chantier est introuvable : il a peut-être été supprimé.', 'error'); naviguer(adresses.liste, { remplacer: true }); return }
    const geo = chantier.geojson_url ? await fetch(chantier.geojson_url).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null
    origine = { chantier, entites: entitesDe(geo) }
    traceIllisible.value = !!chantier.geojson_url && !origine.entites.length
    remplir()
  }
  chargement.value = false
  await repartir()
})

function remplir() {
  const c = origine.chantier
  Object.assign(base, { nom: c.name || '', approuve: !!c.approved, trace: c.geojson_url || '' })
  Object.assign(f, {
    nom: c.name || '', nature: c.nature || '', localisation: c.localisation || '', description: c.description || '',
    etat: ETATS.some((e) => e.valeur === c.etat) ? c.etat : 'en_cours',
    debut: (c.date_debut || '').slice(0, 10), fin: (c.date_fin || '').slice(0, 10),
    icone: c.icon || ICONE_CHANTIER, publier: !!c.approved,
  })
  entites.value = origine.entites
}
// Le remplissage n'est pas un changement : on repart de zéro une fois la page posée
async function repartir() {
  await nextTick()
  traceChange.value = false
  modifie.value = false
  Object.keys(erreurs).forEach((k) => { erreurs[k] = '' })
}

/* ── Suivi des changements ── */
watch(f, () => { modifie.value = true }, { deep: true })
watch(entites, () => { traceChange.value = true; modifie.value = true })
// Une erreur s'efface dès qu'on corrige le champ
watch(() => f.nom, (v) => { if (v.trim()) erreurs.nom = '' })
watch(() => [f.debut, f.fin], () => { erreurs.dates = '' })
watch(aUnTrace, (v) => { if (v) erreurs.trace = '' })

function avantDeQuitter(e) { if (modifie.value && !envoi.value) { e.preventDefault(); e.returnValue = '' } }
window.addEventListener('beforeunload', avantDeQuitter)
onBeforeUnmount(() => window.removeEventListener('beforeunload', avantDeQuitter))

/* ── Gestes ── */
async function quitter(e) {
  // Un clic qui ouvre un nouvel onglet garde le comportement du navigateur
  if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
  e?.preventDefault()
  if (modifie.value && !(await confirm({ title: 'Quitter sans enregistrer ?', message: 'Les changements faits sur ce chantier seront perdus.', confirmLabel: 'Quitter', danger: true }))) return
  modifie.value = false
  naviguer(adresses.liste)
}
// Un chantier existant revient à ce qui est enregistré ; un nouveau ramène à la liste
async function annuler() {
  if (!edition.value || !origine) return quitter()
  remplir()
  await repartir()
}

function valider() {
  erreurs.nom = f.nom.trim() ? '' : 'Donnez un nom au chantier.'
  erreurs.dates = f.debut && f.fin && f.fin < f.debut ? 'La fin ne peut pas précéder le début.' : ''
  erreurs.trace = aUnTrace.value ? '' : 'Dessinez l\'emplacement du chantier sur la carte, ou importez un fichier.'
  const premier = [['nom', 'tw-name'], ['dates', 'tw-date-fin'], ['trace', 'tw-sect-location']].find(([c]) => erreurs[c])
  if (!premier) return true
  const manque = [['nom', 'le nom'], ['trace', 'l\'emplacement']].filter(([c]) => erreurs[c]).map(([, mot]) => mot)
  toast(manque.length > 1 ? `Il manque ${manque.join(' et ')} du chantier.` : erreurs[premier[0]], 'error')
  const el = element(premier[1])
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (el?.tagName === 'INPUT') el.focus({ preventScroll: true })
  return false
}

async function enregistrer() {
  if (envoi.value || !valider()) return
  envoi.value = true
  const creation = !edition.value
  const publication = store.isAdmin && f.publier !== base.approuve
  try {
    // Le tracé part d'abord ; une nouvelle tentative réutilise celui déjà envoyé
    if (traceChange.value) {
      base.trace = await api.uploadTravauxGeoJSON(collection(entites.value))
      traceChange.value = false
    }
    const champs = {
      name: f.nom.trim(),
      nature: f.nature.trim() || null,
      localisation: f.localisation.trim() || null,
      description: f.description.trim() || null,
      etat: f.etat,
      date_debut: f.debut || null,
      date_fin: f.fin || null,
      icon: f.icone || ICONE_CHANTIER,
      geojson_url: base.trace,
    }
    if (creation) {
      await api.createTravaux({ ...champs, approved: store.isAdmin && f.publier })
      toast(!store.isAdmin ? 'Chantier proposé : un administrateur de l\'espace va le relire.' : f.publier ? 'Chantier publié sur la carte.' : 'Chantier enregistré, pas encore sur la carte.', 'success')
    } else {
      await api.updateTravaux(base.id, { ...champs, ...(store.isAdmin ? { approved: f.publier } : {}), last_update: new Date().toISOString() })
      toast(publication ? (f.publier ? 'Modifications enregistrées, chantier publié sur la carte.' : 'Modifications enregistrées, chantier retiré de la carte.') : 'Modifications enregistrées.', 'success')
    }
    modifie.value = false
    naviguer(adresses.liste)
  } catch (e) {
    console.warn('[administration] enregistrement du chantier', e)
    toast(`Le chantier n'a pas été enregistré : ${e.message || 'erreur inconnue'}`, 'error')
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div ref="racine" class="mx-auto max-w-3xl">
    <div v-if="chargement" aria-busy="true">
      <Skeleton class="h-4 w-24" />
      <Skeleton class="mt-6 h-9 w-1/2 rounded-2xl" />
      <div class="mt-10 space-y-6">
        <Skeleton v-for="n in 3" :key="n" class="h-64 w-full rounded-4xl" />
      </div>
    </div>

    <template v-else>
      <EnTete :titre="edition ? (base.nom || 'Chantier sans nom') : 'Nouveau chantier'">
        <template #avant>
          <LienRetour :adresse="adresses.liste" @click="quitter">Travaux</LienRetour>
        </template>
      </EnTete>

      <!-- Pas de <form> : la touche Entrée dans un champ n'enregistre (et ne publie) jamais le chantier par surprise -->
      <div class="mt-10 space-y-6">
        <SectionFormulaire id="tw-sect-identity" :icone="Note01Icon" titre="Le chantier" description="Ce que la carte publique dit du chantier.">
          <FieldGroup>
            <Field :data-invalid="erreurs.nom ? true : undefined">
              <FieldLabel for="tw-name">Nom du chantier</FieldLabel>
              <Input id="tw-name" v-model="f.nom" maxlength="120" autocomplete="off" :aria-invalid="!!erreurs.nom" class="h-11 text-base font-medium md:text-base" placeholder="Ex. : Réfection de la chaussée, rue de la République" />
              <FieldError v-if="erreurs.nom">{{ erreurs.nom }}</FieldError>
              <FieldDescription v-else>Affiché sur la carte et dans la chronologie des travaux.</FieldDescription>
            </Field>
            <div class="grid gap-6 sm:grid-cols-2">
              <Field>
                <FieldLabel for="tw-nature">Nature des travaux <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <Input id="tw-nature" v-model="f.nature" maxlength="80" autocomplete="off" placeholder="Ex. : voirie, réseaux, éclairage" />
                <FieldDescription>Les habitants filtrent les chantiers par nature.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel for="tw-localisation">Adresse <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <Input id="tw-localisation" v-model="f.localisation" maxlength="160" autocomplete="off" placeholder="Ex. : avenue Jean-Jaurès" />
                <FieldDescription>La rue ou le quartier, en toutes lettres.</FieldDescription>
              </Field>
            </div>
            <Field>
              <FieldLabel for="tw-description">Description <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
              <Textarea id="tw-description" v-model="f.description" maxlength="1000" class="min-h-28 leading-relaxed" placeholder="Ce qui change pour les habitants : circulation, stationnement, bruit, horaires." />
            </Field>
          </FieldGroup>
        </SectionFormulaire>

        <SectionFormulaire id="tw-sect-planning" :icone="Calendar03Icon" titre="Avancement" description="Où en est le chantier, et quand il a lieu.">
          <FieldGroup>
            <FieldSet class="gap-3">
              <FieldLegend variant="label" class="mb-0">État</FieldLegend>
              <ToggleGroup
                id="tw-etat-picker"
                type="single"
                variant="outline"
                :spacing="2"
                :model-value="f.etat"
                aria-label="État du chantier"
                class="w-full flex-wrap"
                @update:model-value="(v) => { if (v) f.etat = v }"
              >
                <ToggleGroupItem
                  v-for="e in ETATS"
                  :key="e.valeur"
                  :value="e.valeur"
                  :data-val="e.valeur"
                  class="h-9 gap-2 px-3.5 data-[state=on]:border-primary data-[state=on]:bg-primary/8 data-[state=on]:text-foreground dark:data-[state=on]:bg-primary/15"
                >
                  <span :class="['size-2 shrink-0 rounded-full', e.point]" aria-hidden="true" />
                  {{ e.libelle }}
                </ToggleGroupItem>
              </ToggleGroup>
            </FieldSet>
            <div class="grid gap-6 sm:grid-cols-2">
              <Field>
                <FieldLabel for="tw-date-debut">Début <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <Input id="tw-date-debut" v-model="f.debut" type="date" class="h-10" />
              </Field>
              <Field :data-invalid="erreurs.dates ? true : undefined">
                <FieldLabel for="tw-date-fin">Fin <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <Input id="tw-date-fin" v-model="f.fin" type="date" class="h-10" :min="f.debut || undefined" :aria-invalid="!!erreurs.dates" />
                <FieldError v-if="erreurs.dates">{{ erreurs.dates }}</FieldError>
              </Field>
            </div>
          </FieldGroup>
        </SectionFormulaire>

        <SectionFormulaire id="tw-sect-location" :icone="Location01Icon" titre="Emplacement" description="Le tracé du chantier sur la carte publique : un ou plusieurs points, lignes ou zones.">
          <Alert v-if="traceIllisible && !traceChange" variant="warning" class="mb-4">
            <Icone :icone="Alert02Icon" />
            <AlertDescription><p>Le tracé actuel n'a pas pu être lu. Il reste en place tant que vous n'en dessinez ou n'en importez pas un autre.</p></AlertDescription>
          </Alert>
          <CarteTrace v-model="entites" :espace="espace" :couleur="couleur" :invalide="!!erreurs.trace" />
          <FieldError v-if="erreurs.trace" class="mt-3">{{ erreurs.trace }}</FieldError>
        </SectionFormulaire>

        <SectionFormulaire id="tw-sect-display" :icone="PaintBoardIcon" titre="Icône" description="L'icône du chantier sur la carte publique.">
          <ChoixIcone v-model="f.icone" />
          <input id="tw-icon" type="hidden" :value="f.icone">
        </SectionFormulaire>

        <SectionFormulaire id="tw-sect-publish" :icone="ViewIcon" titre="Publication">
          <ChampInterrupteur v-if="store.isAdmin" id="tw-publish" v-model="f.publier" libelle="Afficher sur la carte publique" :aide="aidePublication" />
          <p v-else class="text-sm text-pretty text-muted-foreground">
            {{ edition && base.approuve ? 'Ce chantier est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Un administrateur de l\'espace relira le chantier avant de le publier sur la carte.' }}
          </p>
        </SectionFormulaire>
      </div>

      <BarreEnregistrement
        :visible="!edition || modifie"
        :envoi="envoi"
        :libelle="libelleEnvoi"
        :message="edition ? 'Modifications non enregistrées' : 'Nouveau chantier, pas encore enregistré'"
        :annulation="edition ? 'Annuler les modifications' : 'Annuler'"
        @enregistrer="enregistrer"
        @annuler="annuler"
      />
    </template>
  </div>
</template>
