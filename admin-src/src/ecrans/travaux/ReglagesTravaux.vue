<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Alert02Icon, Database02Icon, Layers01Icon, PencilEdit02Icon, TestTube01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import ChoixPastilles from '@/components/ChoixPastilles.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import Icone from '@/components/Icone.vue'
import { useGardeDepart } from '@/lib/garde.js'
import { couleurDonnee, iconeDonnee } from '@/lib/presentation.js'
import { estAdresseWeb } from '@/lib/securite.js'
import { COULEUR_CHANTIER } from './etat.js'
import { useFlux } from './flux.js'
import EssaiFlux from './EssaiFlux.vue'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Les réglages propres au module Travaux (onglet des administrateurs) : d'où
 * viennent ses chantiers (saisis ici, ou un flux open data) et les couches qui
 * s'affichent avec lui. L'allumage, le nom, l'icône et la place du module se
 * règlent dans la page Modules, sa couleur ailleurs : ils sont renvoyés tels
 * quels. */
const props = defineProps({ reglages: { type: Object, default: undefined } })
const emit = defineEmits(['enregistre'])

// La couche des chantiers eux-mêmes : toujours chargée avec le module, elle ne se choisit pas
const COUCHE_CHANTIERS = 'travaux'
const SOURCES = {
  city_travaux: {
    libelle: 'Saisis dans l\'administration', icone: PencilEdit02Icon,
    texte: 'Vous créez et modifiez les chantiers ici, chacun avec son tracé et ses dates.',
    points: ['L\'équipe propose, un administrateur publie', 'Tracé dessiné sur la carte ou importé'],
  },
  url: {
    libelle: 'Un flux open data', icone: Database02Icon,
    texte: 'La carte lit un fichier GeoJSON publié par un autre service, et le suit à chaque visite.',
    points: ['Toujours à jour, sans saisie', 'Un fichier GeoJSON ou un service WFS'],
  },
}

const lire = (r) => ({
  source: r?.source_type === 'url' ? 'url' : 'city_travaux',
  url: r?.url || '',
  couches: (r?.layers_to_display || []).filter((n) => n !== COUCHE_CHANTIERS),
})
const copie = (v) => ({ ...v, couches: [...v.couches] })
const empreinte = (v) => JSON.stringify({ ...v, couches: [...v.couches].sort() })
const enPlace = ref(lire(props.reglages))
const f = ref(copie(enPlace.value))
const couches = ref(null)
const erreurUrl = ref('')
const envoi = ref(false)

const modifie = computed(() => empreinte(f.value) !== empreinte(enPlace.value))
const choixCouches = computed(() => (couches.value || []).map((c) => ({
  valeur: c.name, libelle: c.name, icone: iconeDonnee(c.icon, 'fa-solid fa-layer-group'), attrs: { 'data-layer': c.name },
})))
watch(() => props.reglages, (r) => { enPlace.value = lire(r); f.value = copie(enPlace.value) })
useGardeDepart(() => modifie.value && !envoi.value, { title: 'Quitter sans enregistrer ?', message: 'Les réglages modifiés du module Travaux seront perdus.' })
watch(() => [f.value.source, f.value.url], () => { erreurUrl.value = '' })

// L'essai du flux : ce que la carte publique en lirait, avant d'enregistrer
const essai = useFlux()
const couleur = computed(() => couleurDonnee(props.reglages?.color, COULEUR_CHANTIER))
const essaye = ref('')
function essayer() {
  const url = f.value.url.trim()
  if (!estAdresseWeb(url)) { erreurUrl.value = 'L\'adresse du flux doit être une adresse web complète, qui commence par https://'; return }
  essaye.value = url
  essai.lire(url)
}
// Le flux déjà réglé se montre tel que la carte le lit
watch(() => enPlace.value.url, (url) => { if (url && enPlace.value.source === 'url' && f.value.url === url) essayer() }, { immediate: true })
const essaiAJour = computed(() => !!essaye.value && essaye.value === f.value.url.trim())

onMounted(async () => {
  const toutes = await api.getLayers().catch(() => [])
  couches.value = toutes.filter((c) => c.name !== COUCHE_CHANTIERS)
})

async function enregistrer() {
  const url = f.value.url.trim()
  if (f.value.source === 'url' && !url) { erreurUrl.value = 'Donnez l\'adresse du flux, ou revenez à la saisie dans l\'administration.'; return }
  if (f.value.source === 'url' && !estAdresseWeb(url)) { erreurUrl.value = 'L\'adresse du flux doit être une adresse web complète, qui commence par https://'; return }
  envoi.value = true
  try {
    await api.updateTravauxConfig({
      ...props.reglages,
      // Un module jamais réglé naît éteint : c'est la page Modules qui l'allume
      enabled: props.reglages?.enabled ?? false,
      source_type: f.value.source,
      url: f.value.source === 'url' ? url : null,
      layers_to_display: [COUCHE_CHANTIERS, ...f.value.couches],
    })
  } catch (e) {
    envoi.value = false
    toast(`Les réglages n'ont pas été enregistrés : ${e.message}`, 'error')
    return
  }
  const relus = await api.getTravauxConfig().catch(() => null)
  envoi.value = false
  toast('Réglages enregistrés.', 'success')
  emit('enregistre', relus)
}
function annuler() { f.value = copie(enPlace.value); erreurUrl.value = '' }
</script>

<template>
  <div class="max-w-3xl">
    <div v-if="reglages === undefined" class="space-y-6" aria-busy="true">
      <Skeleton v-for="n in 3" :key="n" class="h-40 w-full rounded-4xl" />
    </div>

    <div v-else class="space-y-6">
      <SectionFormulaire id="twc-sect-source" :icone="Database02Icon" titre="Source des chantiers" description="D'où la carte publique tire les chantiers qu'elle montre.">
        <FieldGroup>
          <RadioGroup v-model="f.source" class="grid gap-3 sm:grid-cols-2" aria-label="Source des chantiers">
            <FieldLabel
              v-for="(s, cle) in SOURCES"
              :key="cle"
              :data-source="cle"
              class="relative w-full cursor-pointer flex-col items-start gap-4 rounded-3xl bg-input/30 p-5 font-normal ring-1 ring-foreground/5 transition-all hover:bg-input/50 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:ring-2 has-data-[state=checked]:ring-primary/60"
            >
              <span class="flex w-full items-start justify-between gap-3">
                <span class="flex size-11 items-center justify-center rounded-2xl bg-background text-foreground/80 shadow-sm ring-1 ring-foreground/5" aria-hidden="true"><Icone :icone="s.icone" /></span>
                <RadioGroupItem :value="cle" />
              </span>
              <span class="grid gap-1.5">
                <span class="text-base font-semibold">{{ s.libelle }}</span>
                <span class="text-sm leading-snug text-pretty text-muted-foreground">{{ s.texte }}</span>
              </span>
              <ul class="grid gap-1.5 text-sm">
                <li v-for="p in s.points" :key="p" class="flex items-center gap-2"><Icone :icone="Tick02Icon" class="size-4 shrink-0 text-primary" /> {{ p }}</li>
              </ul>
            </FieldLabel>
          </RadioGroup>

          <template v-if="f.source === 'url'">
            <Field :data-invalid="erreurUrl ? true : undefined">
              <FieldLabel for="twc-url">Adresse du flux GeoJSON</FieldLabel>
              <InputGroup class="h-10">
                <InputGroupInput id="twc-url" v-model="f.url" type="url" inputmode="url" autocomplete="off" :aria-invalid="!!erreurUrl" placeholder="https://data.ma-commune.fr/chantiers.geojson" @keydown.enter.prevent="essayer" />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton id="twc-essayer" variant="secondary" size="sm" :disabled="!f.url.trim() || essai.chargement.value" @click="essayer">
                    <Icone :icone="TestTube01Icon" /> {{ essaiAJour ? 'Essayer de nouveau' : 'Essayer le flux' }}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <FieldError v-if="erreurUrl">{{ erreurUrl }}</FieldError>
              <FieldDescription v-else>Un fichier GeoJSON en degrés (WGS 84), ou un service WFS qui en rend un. Essayez-le pour voir ce que la carte publique en lira.</FieldDescription>
            </Field>
            <EssaiFlux
              v-if="essaiAJour"
              :key="essai.lu.value?.getTime() ?? 'essai'"
              :geo="essai.geo.value"
              :chantiers="essai.chantiers.value"
              :erreur="essai.erreur.value"
              :chargement="essai.chargement.value"
              :couleur="couleur"
            />
            <Alert v-if="enPlace.source !== 'url'" variant="warning">
              <Icone :icone="Alert02Icon" />
              <AlertDescription><p>Les chantiers saisis ici ne paraîtront plus sur la carte et ne se modifieront plus. Ils sont gardés, et reviennent si vous repassez à la saisie.</p></AlertDescription>
            </Alert>
          </template>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="twc-sect-couches" :icone="Layers01Icon" titre="Couches affichées avec les chantiers" description="Elles s'ajoutent à la carte quand un habitant ouvre le module Travaux : déviations, périmètres, réseaux." facultatif>
        <div v-if="couches === null" class="flex flex-wrap gap-2" aria-busy="true">
          <Skeleton v-for="n in 4" :key="n" class="h-9 w-28 rounded-full" />
        </div>
        <ChoixPastilles v-else-if="choixCouches.length" id="twc-layers" v-model="f.couches" :options="choixCouches" etiquette="Couches affichées avec les chantiers" multiple />
        <p v-else class="text-sm text-pretty text-muted-foreground">L'espace n'a pas encore d'autre couche de carte. Une couche ajoutée à l'espace pourra s'afficher ici avec les chantiers.</p>
      </SectionFormulaire>

      <BarreEnregistrement :visible="modifie" :envoi="envoi" libelle="Enregistrer les réglages" @enregistrer="enregistrer" @annuler="annuler" />
    </div>
  </div>
</template>
