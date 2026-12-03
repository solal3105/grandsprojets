<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { Alert02Icon, Calendar03Icon, Location01Icon, MagicWand01Icon, Note01Icon, PaintBoardIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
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
import { COULEUR_CHANTIER, ETATS, ICONE_CHANTIER, etatDe } from './etat.js'
import { etatParDates } from './flux.js'
import ApercuChantier from './ApercuChantier.vue'
import ChoixPeriode from './ChoixPeriode.vue'

/* Créer ou modifier un chantier, sur une seule page : ce que la carte en
 * dit, son avancement et sa période (au calendrier), son emplacement et son
 * icône. La colonne de droite, comme pour un projet de la carte, porte la
 * publication, ce qui manque à la fiche, l'enregistrement et le chantier tel
 * qu'il paraîtra sur la carte publique, mis à jour pendant la saisie. Le nom
 * et l'emplacement sont obligatoires : sans tracé, un chantier n'a pas de
 * place sur la carte (la base le refuse). Quand les dates disent un autre
 * avancement que celui choisi, la page le propose. */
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
const erreurs = reactive({ nom: '', trace: '' })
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

// L'avancement que disent les dates, proposé quand il diffère de celui choisi (« Prévu » vaut « À venir »)
const etatDesDates = computed(() => {
  if (!f.debut && !f.fin) return null
  const e = etatParDates(f.debut, f.fin)
  const choisi = f.etat === 'prevu' ? 'a_venir' : f.etat
  return e === choisi ? null : etatDe(e)
})

// Ce que la fiche du chantier contient déjà, dans l'ordre de la page
const reperes = computed(() => [
  { cle: 'nom', libelle: 'Nom', ok: !!f.nom.trim(), requis: true, section: 'tw-sect-identity' },
  { cle: 'trace', libelle: 'Emplacement sur la carte', ok: aUnTrace.value, requis: true, section: 'tw-sect-location' },
  { cle: 'dates', libelle: 'Période', ok: !!(f.debut || f.fin), section: 'tw-sect-planning' },
  { cle: 'nature', libelle: 'Nature des travaux', ok: !!f.nature.trim(), section: 'tw-sect-identity' },
  { cle: 'adresse', libelle: 'Adresse', ok: !!f.localisation.trim(), section: 'tw-sect-identity' },
  { cle: 'description', libelle: 'Description', ok: !!f.description.trim(), section: 'tw-sect-identity' },
])
const remplis = computed(() => reperes.value.filter((r) => r.ok).length)
function aller(section) { element(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

// Le chantier tel que la carte publique le montrera, pendant la saisie
const apercu = computed(() => ({
  name: f.nom.trim(), nature: f.nature.trim(), localisation: f.localisation.trim(), description: f.description.trim(),
  etat: f.etat, date_debut: f.debut || null, date_fin: f.fin || null, icon: f.icone,
}))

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
  erreurs.trace = aUnTrace.value ? '' : 'Dessinez l\'emplacement du chantier sur la carte, ou importez un fichier.'
  const premier = [['nom', 'tw-name'], ['trace', 'tw-sect-location']].find(([c]) => erreurs[c])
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
  <div ref="racine" class="mx-auto max-w-6xl">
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
      <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div class="min-w-0 space-y-6">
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

          <SectionFormulaire id="tw-sect-planning" :icone="Calendar03Icon" titre="Avancement" description="Quand le chantier a lieu, et où il en est.">
            <FieldGroup>
              <Field>
                <FieldLabel for="tw-periode">Période <span class="font-normal text-muted-foreground">(facultatif)</span></FieldLabel>
                <ChoixPeriode id="tw-periode" v-model:debut="f.debut" v-model:fin="f.fin" />
                <FieldDescription>La carte publique annonce ces dates, et la frise des travaux les dessine.</FieldDescription>
              </Field>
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
                <div v-if="etatDesDates" id="tw-etat-suggestion" class="flex flex-col gap-2.5 rounded-2xl bg-muted/60 px-3.5 py-3 text-sm sm:flex-row sm:items-center">
                  <Icone :icone="MagicWand01Icon" class="hidden size-4 shrink-0 text-muted-foreground sm:block" />
                  <p class="flex-1 text-pretty">D'après ses dates, ce chantier est « {{ etatDesDates.libelle }} ».</p>
                  <Button variant="outline" size="sm" class="shrink-0" @click="f.etat = etatDesDates.valeur">Le passer « {{ etatDesDates.libelle }} »</Button>
                </div>
              </FieldSet>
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
        </div>

        <!-- La publication, ce qui manque, l'enregistrement et le chantier tel qu'il paraîtra sur la carte -->
        <aside class="space-y-6 lg:sticky lg:top-8 lg:-m-2 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:p-2" aria-label="Publication du chantier">
          <Card id="tw-sect-publish">
            <CardHeader><CardTitle as="h2">Publication</CardTitle></CardHeader>
            <CardContent>
              <ChampInterrupteur v-if="store.isAdmin" id="tw-publish" v-model="f.publier" libelle="Afficher sur la carte publique" :aide="aidePublication" />
              <p v-else class="text-sm leading-snug text-pretty text-muted-foreground">
                {{ edition && base.approuve ? 'Ce chantier est sur la carte publique : vos modifications y paraissent dès l\'enregistrement.' : 'Un administrateur de l\'espace relira le chantier avant de le publier sur la carte.' }}
              </p>

              <div class="mt-6 border-t pt-5">
                <div class="flex items-baseline justify-between gap-3">
                  <h3 class="text-sm font-medium">La fiche du chantier</h3>
                  <span class="text-xs text-muted-foreground tabular-nums">{{ remplis }} sur {{ reperes.length }}</span>
                </div>
                <Progress :model-value="(remplis / reperes.length) * 100" class="mt-2.5 h-1.5" :aria-label="`${remplis} éléments remplis sur ${reperes.length}`" />
                <ul class="-mx-2 mt-3 space-y-0.5" aria-label="Contenu de la fiche">
                  <li v-for="r in reperes" :key="r.cle">
                    <button type="button" class="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30" @click="aller(r.section)">
                      <span
                        :class="['flex size-[1.125rem] shrink-0 items-center justify-center rounded-full transition-colors',
                                 r.ok ? 'bg-success text-background' : r.requis ? 'border-[1.5px] border-dashed border-warning' : 'border-[1.5px] border-dashed border-muted-foreground/40']"
                        aria-hidden="true"
                      >
                        <Icone v-if="r.ok" :icone="Tick02Icon" class="size-3" />
                      </span>
                      <span :class="r.ok ? '' : 'text-muted-foreground'">{{ r.libelle }}</span>
                      <span v-if="r.requis && !r.ok" class="ml-auto text-xs font-medium text-warning">À remplir</span>
                      <span class="sr-only">{{ r.ok ? ', rempli' : r.requis ? ', obligatoire' : ', facultatif' }}</span>
                    </button>
                  </li>
                </ul>
              </div>

              <p v-if="edition && modifie" class="mt-5 flex items-center gap-2 text-sm font-medium" aria-live="polite">
                <span class="size-2 rounded-full bg-warning" aria-hidden="true" /> Modifications non enregistrées
              </p>
              <div class="mt-5 hidden flex-col gap-2 lg:flex">
                <Button id="tw-submit" size="lg" class="w-full" :disabled="envoi || (edition && !modifie)" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
                <Button variant="ghost" class="w-full" :disabled="envoi || (edition && !modifie)" @click="annuler">{{ edition ? 'Annuler les modifications' : 'Annuler' }}</Button>
              </div>
            </CardContent>
          </Card>

          <div>
            <h2 class="px-1 text-sm font-medium">Sur la carte publique</h2>
            <ApercuChantier class="mt-3" :chantier="apercu" :couleur="couleur" apercu />
          </div>
        </aside>
      </div>

      <!-- Sur un téléphone ou une tablette, l'enregistrement reste au bas de l'écran (on quitte par le lien du haut) -->
      <div v-if="!edition || modifie" class="sticky bottom-4 z-30 mt-8 lg:hidden">
        <Button size="lg" class="w-full shadow-lg" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : libelleEnvoi }}</Button>
      </div>
    </template>
  </div>
</template>
