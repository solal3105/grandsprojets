<script setup>
import { computed, ref, watch } from 'vue'
import {
  Alert02Icon, IdentityCardIcon, Image01Icon, LinkSquare02Icon, MapsGlobal01Icon, PaintBucketIcon, RefreshIcon, SlidersHorizontalIcon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import ChoixCouleur from '@/components/ChoixCouleur.vue'
import ChoixImage from '@/components/ChoixImage.vue'
import ChoixVue from '@/components/ChoixVue.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import { oublierEspace } from '@/lib/espace.js'
import BoutonsCarte from './BoutonsCarte.vue'
import { HEX6, contrasteAvecBlanc } from '@/lib/couleur.js'

/* La structure de l'espace, telle que la carte publique la montre : son nom,
 * ses logos et son icône d'onglet, sa couleur, la vue et le fond sur lesquels
 * elle s'ouvre, ses boutons et les espaces de son sélecteur. Une lecture en
 * échec ne montre pas de formulaire : enregistré, il effacerait les logos et
 * les réglages de l'espace. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, toast } = props.contexte

const COULEUR_PAR_DEFAUT = '#14AE5C'
const PLATEFORME = 'plateforme' // le fond de la plateforme, faute d'un choix (une liste n'accepte pas de valeur vide)
const FRANCE = { centre: [2.35, 46.85], zoom: 5 } // la carte d'un espace dont la vue n'est pas réglée
const SELECTEUR = 'city'
const IMAGES = [
  { cle: 'logo', colonne: 'logo_url' },
  { cle: 'dark_logo', colonne: 'dark_logo_url' },
  { cle: 'favicon', colonne: 'favicon_url' },
]
const TYPES_LOGO = { 'image/png': 'PNG', 'image/svg+xml': 'SVG', 'image/webp': 'WebP', 'image/jpeg': 'JPG' }
const TYPES_ICONE = { 'image/png': 'PNG', 'image/svg+xml': 'SVG', 'image/webp': 'WebP', 'image/x-icon': 'ICO', 'image/vnd.microsoft.icon': 'ICO' }

const etat = ref('lecture')
const marque = ref(null)
const catalogue = ref([])
const fonds = ref([])
const enPlace = ref(null)
const f = ref(null)
const aucuneImage = () => Object.fromEntries(IMAGES.map((i) => [i.cle, { fichier: null, retiree: false }]))
const images = ref(aucuneImage())
const erreurEspaces = ref('')
const envoi = ref(false)
// Change à chaque lecture : la liste des espaces relit alors leurs noms, celui-ci compris
const lecture = ref(0)
// Une image déjà envoyée n'est pas renvoyée si l'enregistrement est retenté
const deposees = new WeakMap()

const lire = (m) => ({
  nom: m.brand_name || '',
  couleur: HEX6.test(m.primary_color || '') ? m.primary_color.toLowerCase() : COULEUR_PAR_DEFAUT.toLowerCase(),
  fond: m.default_basemap || PLATEFORME,
  vue: m.center_lng != null && m.center_lat != null ? { centre: [Number(m.center_lng), Number(m.center_lat)], zoom: Math.round(Number(m.zoom) || 12) } : null,
  boutons: [...(m.enabled_toggles || [])],
  espaces: [...(m.enabled_cities || [])],
})
const copie = (v) => ({ ...v, vue: v.vue && { ...v.vue }, boutons: [...v.boutons], espaces: [...v.espaces] })
const empreinte = (v) => JSON.stringify({ ...v, nom: v.nom.trim(), boutons: [...v.boutons].sort() })

function poser(m) {
  marque.value = m
  enPlace.value = lire(m)
  f.value = copie(enPlace.value)
  images.value = aucuneImage()
  erreurEspaces.value = ''
  lecture.value++
}

async function charger() {
  etat.value = 'lecture'
  const [m, boutons, liste] = await Promise.all([
    api.getBranding().catch(() => null),
    api.getUIToggles().catch(() => []),
    api.getBasemaps().catch(() => []),
  ])
  if (!m) { etat.value = 'echec'; return }
  catalogue.value = boutons || []
  fonds.value = liste || []
  poser(m)
  etat.value = 'lu'
}
charger()

const modifie = computed(() => !!f.value && (
  empreinte(f.value) !== empreinte(enPlace.value)
  || Object.values(images.value).some((c) => c.fichier || c.retiree)
))
const adresseCarte = computed(() => `${location.origin}/ville/${encodeURIComponent(store.city)}/carte`)
const fondPlateforme = computed(() => fonds.value.find((b) => b.is_default)?.label)
const couleurClaire = computed(() => HEX6.test(f.value?.couleur || '') && contrasteAvecBlanc(f.value.couleur) < 3)
watch(() => [f.value?.espaces.length, f.value?.boutons.includes(SELECTEUR)], () => { erreurEspaces.value = '' })

async function enregistrer() {
  const v = f.value
  if (catalogue.value.length && v.boutons.includes(SELECTEUR) && !v.espaces.length) {
    erreurEspaces.value = 'Ajoutez au moins un espace, ou masquez le sélecteur d\'espace.'
    return
  }
  envoi.value = true
  try {
    const adresses = {}
    for (const { cle, colonne } of IMAGES) {
      const c = images.value[cle]
      if (c.fichier) {
        if (!deposees.has(c.fichier)) deposees.set(c.fichier, await api.uploadBrandingAsset(c.fichier, cle))
        adresses[colonne] = deposees.get(c.fichier)
      } else {
        // La base refuse un logo nul : une image retirée s'enregistre vide
        adresses[colonne] = c.retiree ? '' : (marque.value[colonne] || '')
      }
    }
    const connus = new Set(catalogue.value.map((b) => b.key))
    const ligne = await api.updateBranding({
      brand_name: v.nom.trim() || null,
      ...adresses,
      primary_color: v.couleur.toUpperCase(),
      default_basemap: v.fond === PLATEFORME ? null : v.fond,
      ...(v.vue && { center_lng: v.vue.centre[0], center_lat: v.vue.centre[1], zoom: v.vue.zoom }),
      // Dans l'ordre du catalogue, et sans perdre ceux qu'il ne liste pas
      enabled_toggles: [
        ...catalogue.value.filter((b) => v.boutons.includes(b.key)).map((b) => b.key),
        ...v.boutons.filter((k) => !connus.has(k)),
      ],
      enabled_cities: v.espaces.length ? v.espaces : null,
    })
    poser(ligne)
    oublierEspace(store.city)
    // Le menu de l'administration montre le nom et le logo de l'espace : il les relit
    document.dispatchEvent(new CustomEvent('adm:marque'))
    toast('Structure enregistrée.', 'success')
  } catch (e) {
    toast(`La structure n'a pas été enregistrée : ${e.message}`, 'error')
  } finally {
    envoi.value = false
  }
}
function annuler() { poser(marque.value) }
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete titre="Structure" />

    <div class="mt-8 max-w-3xl">
      <div v-if="etat === 'lecture'" class="space-y-6" aria-busy="true">
        <Skeleton v-for="n in 3" :key="n" class="h-48 w-full rounded-4xl" />
      </div>

      <EtatVide v-else-if="etat === 'echec'" seul :icone="Alert02Icon" titre="La structure ne s'est pas chargée" texte="Rien n'a été modifié. Vérifiez votre connexion, puis réessayez.">
        <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
      </EtatVide>

      <div v-else class="space-y-6">
        <SectionFormulaire id="st-sect-identite" :icone="IdentityCardIcon" titre="Identité" description="Le nom de l'espace et l'adresse de sa carte publique.">
          <FieldGroup>
            <Field>
              <FieldLabel for="st-brand-name">Nom de l'espace</FieldLabel>
              <Input id="st-brand-name" v-model="f.nom" maxlength="80" autocomplete="off" placeholder="Métropole de Lyon" />
              <FieldDescription>Il s'affiche en tête de la carte publique et dans le menu de l'administration.</FieldDescription>
            </Field>
            <div class="space-y-2">
              <p class="text-sm font-medium">Carte publique</p>
              <a id="st-map-link" :href="adresseCarte" target="_blank" rel="noopener" class="inline-flex max-w-full items-center gap-2 text-sm font-medium underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground">
                <span class="truncate">{{ adresseCarte.replace(/^https?:\/\//, '') }}</span>
                <Icone :icone="LinkSquare02Icon" class="size-4 shrink-0" />
              </a>
              <p class="text-[0.8rem] text-pretty text-muted-foreground">Le code de l'espace, <span class="font-mono">{{ store.city }}</span>, ne change pas.</p>
            </div>
          </FieldGroup>
        </SectionFormulaire>

        <SectionFormulaire id="st-sect-logos" :icone="Image01Icon" titre="Logos et icône d'onglet" description="Le logo s'affiche en tête de la carte publique, l'icône dans l'onglet du navigateur." facultatif>
          <div class="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel for="st-logo">Logo sur fond clair</FieldLabel>
              <ChoixImage id="st-logo" v-model="images.logo" :actuelle="marque.logo_url || ''" description="Logo de l'espace sur fond clair" :types="TYPES_LOGO" />
            </Field>
            <Field>
              <FieldLabel for="st-dark-logo">Logo sur fond sombre</FieldLabel>
              <ChoixImage id="st-dark-logo" v-model="images.dark_logo" :actuelle="marque.dark_logo_url || ''" description="Logo de l'espace sur fond sombre" fond="sombre" :types="TYPES_LOGO" />
              <FieldDescription>Pour la carte en thème sombre. Sans lui, elle garde le logo sur fond clair.</FieldDescription>
            </Field>
            <Field class="sm:col-span-2">
              <FieldLabel for="st-favicon">Icône d'onglet</FieldLabel>
              <ChoixImage id="st-favicon" v-model="images.favicon" :actuelle="marque.favicon_url || ''" description="Icône d'onglet de l'espace" :types="TYPES_ICONE" petite />
              <FieldDescription>Une image carrée rend le mieux.</FieldDescription>
            </Field>
          </div>
        </SectionFormulaire>

        <SectionFormulaire id="st-sect-couleur" :icone="PaintBucketIcon" titre="Couleur principale" description="Celle des boutons, des liens et des repères de la carte publique.">
          <Field>
            <FieldLabel for="st-color-picker">Couleur</FieldLabel>
            <div class="flex flex-wrap items-center gap-3">
              <ChoixCouleur id="st-color-picker" v-model="f.couleur" />
              <span class="inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-white" :style="{ backgroundColor: f.couleur }" aria-hidden="true">Bouton</span>
            </div>
            <p v-if="couleurClaire" id="st-color-warning" class="flex items-start gap-2 text-[0.8rem] text-pretty text-warning">
              <Icone :icone="Alert02Icon" class="mt-0.5 size-4 shrink-0" />
              Cette couleur est claire : un texte blanc posé dessus se lit mal. Une teinte plus soutenue se lira mieux.
            </p>
          </Field>
        </SectionFormulaire>

        <SectionFormulaire id="st-sect-carte" :icone="MapsGlobal01Icon" titre="Carte à l'ouverture" description="La vue et le fond sur lesquels s'ouvre la carte publique.">
          <FieldGroup>
            <Field>
              <FieldLabel for="st-map-search">Vue</FieldLabel>
              <ChoixVue id="st-map-search" v-model="f.vue" :fonds="fonds" :fond="f.fond === PLATEFORME ? null : f.fond" :repli="FRANCE" />
              <FieldDescription>Déplacez la carte, ou cherchez une commune : la carte publique s'ouvre sur ce centre et ce zoom.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel for="st-basemap">Fond de carte</FieldLabel>
              <Select v-model="f.fond">
                <SelectTrigger id="st-basemap" class="h-10! w-full sm:w-80!">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem :value="PLATEFORME">{{ fondPlateforme ? `Celui de la plateforme (${fondPlateforme})` : 'Celui de la plateforme' }}</SelectItem>
                  <SelectItem v-for="b in fonds" :key="b.name" :value="b.name">{{ b.label || b.name }}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </SectionFormulaire>

        <SectionFormulaire id="st-sect-boutons" :icone="SlidersHorizontalIcon" titre="Boutons de la carte" description="Ceux que les visiteurs trouvent sur la carte publique.">
          <BoutonsCarte v-if="catalogue.length" :key="lecture" v-model:boutons="f.boutons" v-model:espaces="f.espaces" :catalogue="catalogue" :erreur-espaces="erreurEspaces" />
          <p v-else class="text-sm text-pretty text-muted-foreground">La liste des boutons ne s'est pas chargée. Ceux en place sur la carte restent tels quels.</p>
        </SectionFormulaire>

        <BarreEnregistrement :visible="modifie" :envoi="envoi" libelle="Enregistrer les modifications" @enregistrer="enregistrer" @annuler="annuler" />
      </div>
    </div>
  </div>
</template>
