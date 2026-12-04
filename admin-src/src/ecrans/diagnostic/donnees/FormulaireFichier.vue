<script setup>
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { Alert02Icon, CheckmarkCircle02Icon, Upload04Icon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import ChoixPastilles from '@/components/ChoixPastilles.vue'
import Icone from '@/components/Icone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import ZoneDepot from '@/components/ZoneDepot.vue'
import * as mesure from '../lib/mesure.js'
import { nombre } from '../lib/texte.js'
import { lireDepot } from './lib/depot.js'
import { AGREGATS, CHAMPS_MAX, coucheDuReglage, reglageInitial } from './lib/couche.js'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Un fichier de la collectivité ajouté aux données de l'espace : on le
 * dépose (avec son tableau s'il en a un), la page le lit sans rien envoyer,
 * propose un réglage (celui d'un export reconnu, sinon le sien), puis
 * l'enregistre dans le compartiment privé de l'espace. L'espace est fixé au
 * dépôt : changer d'espace pendant la lecture n'envoie rien ailleurs. */
const ouvert = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['ajoute'])

const NATURES = [
  { valeur: 'temoignages', libelle: 'Des témoignages', texte: 'Des remarques écrites, par des habitants ou des agents : l\'assistant les lit une à une.' },
  { valeur: 'reference', libelle: 'Des mesures', texte: 'Des comptages ou des relevés : l\'assistant en calcule les chiffres sur le lieu demandé.' },
]
const AUCUN = '-'

const etat = ref('depot')
const erreur = ref('')
const lecture = shallowRef(null)
const ville = ref('')
const r = reactive({ nom: '', nature: 'temoignages', titre: '', champs: [], mesures: [], description: '' })
const erreurs = reactive({ nom: '', description: '', champs: '' })
const choix = ref(null)
const formats = ref([])

watch(ouvert, (o) => { if (o) recommencer() })
function recommencer() {
  etat.value = 'depot'
  erreur.value = ''
  lecture.value = null
}

async function lire(fichiers) {
  if (!fichiers.length) return
  ville.value = store.city
  formats.value = mesure.formatsDe(fichiers)
  erreur.value = ''
  etat.value = 'lecture'
  try {
    const l = await lireDepot(fichiers)
    lecture.value = Object.freeze(l)
    Object.assign(r, reglageInitial(l))
    Object.assign(erreurs, { nom: '', description: '', champs: '' })
    etat.value = 'reglage'
  } catch (e) {
    erreur.value = e.message
    etat.value = 'depot'
    mesure.ajoutEchoue('file', 'read', formats.value)
  }
}
const choisir = (e) => { lire([...e.target.files]); e.target.value = '' }

const optionsChamps = computed(() => (lecture.value?.champs || []).map((c) => ({ valeur: c, libelle: c })))
const champsNombres = computed(() => (lecture.value?.nombres || []).filter((c) => r.champs.includes(c)))
const titre = computed({ get: () => r.titre || AUCUN, set: (v) => { r.titre = v === AUCUN ? '' : v } })
const agregat = (champ) => r.mesures.find((m) => m.field === champ)?.agg || AUCUN
function regler(champ, agg) {
  r.mesures = r.mesures.filter((m) => m.field !== champ)
  if (agg !== AUCUN) r.mesures.push({ field: champ, agg })
}
watch(() => r.nom, (v) => { if (v.trim()) erreurs.nom = '' })
watch(() => r.description, (v) => { if (v.trim()) erreurs.description = '' })
watch(() => r.champs.length, (n) => { if (n <= CHAMPS_MAX) erreurs.champs = '' })

const resume = computed(() => {
  const l = lecture.value
  if (!l) return []
  const n = l.features.length
  const lignes = [`${nombre(n)} ${n > 1 ? 'objets lus' : 'objet lu'} dans « ${l.nom} ».`]
  if (l.recette) lignes.push(`Nous avons reconnu un export ${l.recette.nom}${l.rattache?.annee ? ` : l'année ${l.rattache.annee} est retenue` : ''}, et le réglage qui lui convient est déjà fait.`)
  if (l.rattache) lignes.push(`${nombre(l.rattache.rattaches)} rattachés au tableau « ${l.rattache.tableau} » par la colonne « ${l.rattache.colonne} »${l.rattache.ecartes ? `, ${nombre(l.rattache.ecartes)} sans ligne dans le tableau écartés` : ''}.`)
  return lignes
})

async function ajouter() {
  erreurs.nom = r.nom.trim() ? '' : 'Donnez un nom à ce fichier.'
  erreurs.description = r.description.trim() ? '' : 'Dites en une phrase ce que contient ce fichier : l\'assistant s\'en sert pour savoir quand le lire.'
  erreurs.champs = r.champs.length > CHAMPS_MAX ? `Gardez au plus ${CHAMPS_MAX} champs.` : ''
  if (erreurs.nom || erreurs.description || erreurs.champs) return
  etat.value = 'envoi'
  erreur.value = ''
  try {
    const { geojson, couche } = coucheDuReglage(lecture.value, r)
    const ref = await api.uploadDiagnosticGeoJSON(geojson, ville.value)
    const { error } = await api.addDiagnosticLayer(couche(ref), ville.value)
    if (error) throw error
    mesure.fichierAjoute(lecture.value, r, formats.value)
    toast(`« ${r.nom.trim()} » est ajouté : l'assistant le lira dès la prochaine question.`, 'success')
    ouvert.value = false
    emit('ajoute')
  } catch (e) {
    erreur.value = e.lisible ? e.message : 'Le fichier n\'a pas pu être enregistré. Vérifiez votre connexion, puis réessayez.'
    etat.value = 'reglage'
    mesure.ajoutEchoue('file', 'save', formats.value)
  }
}
</script>

<template>
  <PanneauLateral v-model="ouvert" large titre="Ajouter un fichier" sous-titre="Vos relevés, vos remontées ou vos exports, que l'assistant lira avec les données du territoire." data-formulaire-fichier>
    <input
      ref="choix" type="file" multiple class="hidden" data-champ-fichier
      accept=".geojson,.json,.zip,.shp,.dbf,.shx,.prj,.cpg,.csv" @change="choisir"
    >

    <div v-if="etat === 'depot'" class="flex flex-col gap-4">
      <ZoneDepot
        multiple :icone="Upload04Icon" titre="Déposez votre fichier, ou cliquez pour le choisir"
        texte="GeoJSON, shapefile avec ses fichiers .dbf, .shx et .prj, tableau CSV avec une latitude et une longitude, ou archive zip. Un tableau déposé avec la carte lui est rattaché, et les exports Strava Metro sont reconnus."
        data-depot @choisir="choix.click()" @deposer="lire"
      />
      <Alert v-if="erreur" variant="destructive" role="alert" data-erreur-depot>
        <Icone :icone="Alert02Icon" />
        <AlertDescription>{{ erreur }}</AlertDescription>
      </Alert>
      <p class="text-sm text-pretty text-muted-foreground">Le fichier est lu ici, dans votre navigateur. Il n'est envoyé qu'au moment de l'ajouter, et seuls les administrateurs de l'espace peuvent le lire.</p>
    </div>

    <div v-else-if="etat === 'lecture'" class="flex items-center gap-3 rounded-3xl bg-muted/50 p-5 text-sm" role="status">
      <Spinner class="size-4" /> Lecture du fichier…
    </div>

    <FieldGroup v-else>
      <div class="flex flex-col gap-3 rounded-3xl bg-muted/50 p-5" data-resume-depot>
        <p v-for="(l, i) in resume" :key="i" class="flex gap-2.5 text-sm text-pretty">
          <Icone v-if="i === 0" :icone="CheckmarkCircle02Icon" class="mt-0.5 size-4 shrink-0" />
          <span :class="i > 0 && 'pl-6.5 text-muted-foreground'">{{ l }}</span>
        </p>
        <Button variant="link" size="sm" class="h-auto self-start p-0 pl-6.5" :disabled="etat === 'envoi'" @click="recommencer">Déposer un autre fichier</Button>
      </div>

      <Field :data-invalid="erreurs.nom ? true : undefined">
        <FieldLabel for="dg-fichier-nom">Nom</FieldLabel>
        <Input id="dg-fichier-nom" v-model="r.nom" maxlength="120" autocomplete="off" :aria-invalid="!!erreurs.nom" />
        <FieldError v-if="erreurs.nom">{{ erreurs.nom }}</FieldError>
        <FieldDescription v-else>L'assistant cite ce fichier par ce nom dans ses réponses.</FieldDescription>
      </Field>

      <FieldSet>
        <FieldLegend variant="label">Ce que contient le fichier</FieldLegend>
        <RadioGroup v-model="r.nature" class="grid gap-3 sm:grid-cols-2" aria-label="Ce que contient le fichier">
          <FieldLabel
            v-for="n in NATURES" :key="n.valeur" :data-nature="n.valeur"
            class="w-full cursor-pointer items-start gap-3 rounded-3xl bg-input/30 p-4 font-normal ring-1 ring-foreground/5 transition-colors hover:bg-input/50 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:ring-2 has-data-[state=checked]:ring-primary/60"
          >
            <RadioGroupItem :value="n.valeur" class="mt-0.5" />
            <span class="grid gap-1">
              <span class="text-sm font-medium">{{ n.libelle }}</span>
              <span class="text-sm leading-snug text-pretty text-muted-foreground">{{ n.texte }}</span>
            </span>
          </FieldLabel>
        </RadioGroup>
      </FieldSet>

      <Field :data-invalid="erreurs.description ? true : undefined">
        <FieldLabel for="dg-fichier-description">Description pour l'assistant</FieldLabel>
        <Textarea
          id="dg-fichier-description" v-model="r.description" rows="3" maxlength="600" :aria-invalid="!!erreurs.description"
          placeholder="Par exemple : remarques recueillies lors des balades urbaines de 2026, une par point cité."
        />
        <FieldError v-if="erreurs.description">{{ erreurs.description }}</FieldError>
        <FieldDescription v-else>Ce qui a été relevé, par qui, sur quelle période : l'assistant s'en sert pour savoir quand lire ce fichier.</FieldDescription>
      </Field>

      <FieldSet :data-invalid="erreurs.champs ? true : undefined">
        <FieldLegend variant="label">Champs à garder</FieldLegend>
        <FieldDescription>L'assistant lit ces champs pour chaque objet ; les autres ne sont pas envoyés. {{ CHAMPS_MAX }} au plus.</FieldDescription>
        <ChoixPastilles v-model="r.champs" multiple :options="optionsChamps" etiquette="Champs à garder" />
        <FieldError v-if="erreurs.champs">{{ erreurs.champs }}</FieldError>
      </FieldSet>

      <Field>
        <FieldLabel for="dg-fichier-titre">Champ qui nomme chaque objet</FieldLabel>
        <Select v-model="titre">
          <SelectTrigger id="dg-fichier-titre" class="h-10! w-full sm:w-80!"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem :value="AUCUN">Aucun</SelectItem>
            <SelectItem v-for="c in lecture.champs" :key="c" :value="c">{{ c }}</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>Un nom, une catégorie ou un type : ce qui permet de citer un objet en quelques mots.</FieldDescription>
      </Field>

      <FieldSet v-if="r.nature === 'reference' && champsNombres.length" data-mesures>
        <FieldLegend variant="label">Chiffres à calculer sur un lieu</FieldLegend>
        <FieldDescription>Quand on interroge l'assistant sur un lieu, il calcule ces chiffres sur les objets qui s'y trouvent.</FieldDescription>
        <div class="grid gap-2">
          <div v-for="c in champsNombres" :key="c" class="flex items-center justify-between gap-3 rounded-2xl px-3 py-2 ring-1 ring-foreground/8">
            <span class="min-w-0 truncate text-sm" :title="c">{{ c }}</span>
            <Select :model-value="agregat(c)" @update:model-value="regler(c, $event)">
              <SelectTrigger class="w-40 shrink-0" :aria-label="`Chiffre calculé sur ${c}`"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem :value="AUCUN">Aucun</SelectItem>
                <SelectItem v-for="a in AGREGATS" :key="a.valeur" :value="a.valeur">{{ a.libelle }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FieldSet>

      <Alert v-if="erreur" variant="destructive" role="alert">
        <Icone :icone="Alert02Icon" />
        <AlertDescription>{{ erreur }}</AlertDescription>
      </Alert>
    </FieldGroup>

    <template v-if="etat === 'reglage' || etat === 'envoi'" #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="etat === 'envoi'" @click="ouvert = false">Annuler</Button>
      <Button :disabled="etat === 'envoi'" data-action="ajouter-fichier" @click="ajouter">
        <Spinner v-if="etat === 'envoi'" data-icon="inline-start" />{{ etat === 'envoi' ? 'Envoi…' : 'Ajouter aux données' }}
      </Button>
    </template>
  </PanneauLateral>
</template>
