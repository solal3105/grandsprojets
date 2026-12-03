<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { Alert02Icon, Database02Icon, Layers01Icon, PaintBoardIcon, ViewIcon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChoixIcone from '@/components/ChoixIcone.vue'
import ChoixPastilles from '@/components/ChoixPastilles.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import Icone from '@/components/Icone.vue'
import { iconeDonnee } from '@/lib/presentation.js'
import { estAdresseWeb } from '@/lib/securite.js'
import { ICONE_CHANTIER } from './etat.js'

/* Les réglages du module Travaux (onglet des administrateurs) : s'il paraît
 * sur la carte publique, d'où viennent ses chantiers (saisis ici, ou un flux
 * open data), l'icône de son bouton et les couches qui s'affichent avec lui.
 * Le libellé, la place et la couleur du module se règlent ailleurs : ils sont
 * renvoyés tels quels. */
const props = defineProps({ reglages: { type: Object, default: undefined } })
const emit = defineEmits(['enregistre'])
const { api, toast } = inject('contexte')

// La couche des chantiers eux-mêmes : toujours chargée avec le module, elle ne se choisit pas
const COUCHE_CHANTIERS = 'travaux'
const SOURCES = {
  city_travaux: { libelle: 'Saisis dans l\'administration', texte: 'Vous créez et modifiez les chantiers ici, chacun avec son tracé et ses dates.' },
  url: { libelle: 'Un flux open data', texte: 'La carte lit un fichier GeoJSON publié par un autre service, et le suit à chaque visite.' },
}

const lire = (r) => ({
  actif: !!r?.enabled,
  source: r?.source_type === 'url' ? 'url' : 'city_travaux',
  url: r?.url || '',
  icone: r?.icon_class || ICONE_CHANTIER,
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
watch(() => [f.value.source, f.value.url], () => { erreurUrl.value = '' })

onMounted(async () => {
  const toutes = await api.getLayers().catch(() => [])
  couches.value = toutes.filter((c) => c.name !== COUCHE_CHANTIERS)
})

async function enregistrer() {
  const url = f.value.url.trim()
  if (f.value.source === 'url' && !url) { erreurUrl.value = 'Donnez l\'adresse du flux, ou revenez à la saisie dans l\'administration.'; return }
  if (f.value.source === 'url' && !estAdresseWeb(url)) { erreurUrl.value = 'L\'adresse du flux doit être une adresse web complète, qui commence par https://'; return }
  envoi.value = true
  const { error } = await api.updateTravauxConfig({
    ...props.reglages,
    enabled: f.value.actif,
    source_type: f.value.source,
    url: f.value.source === 'url' ? url : null,
    icon_class: f.value.icone || ICONE_CHANTIER,
    layers_to_display: [COUCHE_CHANTIERS, ...f.value.couches],
  })
  if (error) { envoi.value = false; toast(`Les réglages n'ont pas été enregistrés : ${error.message}`, 'error'); return }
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
      <SectionFormulaire id="twc-sect-activation" :icone="ViewIcon" titre="Sur la carte publique" description="Le module Travaux et son bouton dans la barre des modules.">
        <ChampInterrupteur
          id="twc-enabled"
          v-model="f.actif"
          libelle="Afficher le module Travaux"
          :aide="f.actif ? 'Les habitants ouvrent les travaux depuis la carte publique de l\'espace.' : 'Le module est masqué : la carte publique ne montre aucun chantier.'"
        />
      </SectionFormulaire>

      <SectionFormulaire id="twc-sect-source" :icone="Database02Icon" titre="Source des chantiers" description="D'où la carte publique tire les chantiers qu'elle montre.">
        <FieldGroup>
          <RadioGroup v-model="f.source" class="grid gap-2 sm:grid-cols-2" aria-label="Source des chantiers">
            <FieldLabel
              v-for="(s, cle) in SOURCES"
              :key="cle"
              :data-source="cle"
              class="w-full cursor-pointer items-start gap-3 rounded-3xl bg-input/40 p-4 font-normal ring-1 ring-transparent transition-all hover:bg-input/60 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:ring-primary/40"
            >
              <RadioGroupItem :value="cle" class="mt-0.5" />
              <span class="grid gap-1">
                <span class="text-sm font-medium">{{ s.libelle }}</span>
                <span class="text-xs leading-snug text-pretty text-muted-foreground">{{ s.texte }}</span>
              </span>
            </FieldLabel>
          </RadioGroup>

          <template v-if="f.source === 'url'">
            <Field :data-invalid="erreurUrl ? true : undefined">
              <FieldLabel for="twc-url">Adresse du flux GeoJSON</FieldLabel>
              <Input id="twc-url" v-model="f.url" type="url" inputmode="url" autocomplete="off" :aria-invalid="!!erreurUrl" placeholder="https://data.ma-commune.fr/chantiers.geojson" />
              <FieldError v-if="erreurUrl">{{ erreurUrl }}</FieldError>
              <FieldDescription v-else>Un fichier GeoJSON en degrés (WGS 84), ou un service WFS qui en rend un.</FieldDescription>
            </Field>
            <Alert v-if="enPlace.source !== 'url'" variant="warning">
              <Icone :icone="Alert02Icon" />
              <AlertDescription><p>Les chantiers saisis ici ne paraîtront plus sur la carte et ne se modifieront plus. Ils sont gardés, et reviennent si vous repassez à la saisie.</p></AlertDescription>
            </Alert>
          </template>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="twc-sect-icone" :icone="PaintBoardIcon" titre="Icône du module" :description="`Celle du bouton « ${reglages?.label || 'Travaux'} », dans la barre des modules de la carte publique.`">
        <ChoixIcone v-model="f.icone" />
        <input id="twc-icon" type="hidden" :value="f.icone">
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
