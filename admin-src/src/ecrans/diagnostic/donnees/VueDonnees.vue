<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { Add01Icon, Upload04Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import CarteListe from '@/components/CarteListe.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { TEINTES, pageDuModule } from '@/cadre/sections.js'
import * as mesure from '../lib/mesure.js'
import { accord, nombre } from '@/lib/nombres.js'
import { couchesDeDonnees } from '../lib/territoire.js'
import EtatTerritoire from '../EtatTerritoire.vue'
import AjoutDonnees from './AjoutDonnees.vue'
import FormulaireFichier from './FormulaireFichier.vue'
import FormulaireWaze from './FormulaireWaze.vue'
import LigneCouche from './LigneCouche.vue'
import ReglageCouche from './ReglageCouche.vue'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'

/* Ce que l'assistant lit pour répondre sur l'espace : les données que la
 * collectivité a ajoutées (qu'elle allume, renomme, décrit ou retire), ce que
 * l'espace publie sur Open Projets, et les données qu'Open Projets suit pour
 * tout son territoire. */
const { territoire } = inject('diagnostic')

const fichiers = computed(() => territoire.espace.value?.couches || [])
const donnees = computed(() => couchesDeDonnees(territoire.territoire.value))
const modules = computed(() => donnees.value.filter(([, l]) => l.module).map(([cle, l]) => ({ cle, ...l, page: pageDuModule(l.module) })))
const suivies = computed(() => donnees.value.filter(([, l]) => l.origine !== 'espace' && l.enabled !== false).map(([cle, l]) => ({ cle, ...l })))
const waze = computed(() => fichiers.value.some((c) => c.popup?.source === 'waze'))

const ajout = ref(false)
const fichier = ref(false)
const flux = ref(false)
const reglage = ref(false)
const reglee = ref(null)
const occupes = reactive(new Set())
watch(fichier, (o) => { if (o) mesure.ajoutOuvert('file') })
watch(flux, (o) => { if (o) mesure.ajoutOuvert('waze') })

function choisir(cle) {
  ajout.value = false
  if (cle === 'fichier') fichier.value = true
  else flux.value = true
}
const relire = () => territoire.rafraichirEspace().catch(() => toast('La liste n\'a pas pu être relue. Rouvrez cet onglet pour la voir à jour.', 'warning'))

// `action` : enabled, disabled ou described, pour la mesure.
async function changer(c, champs, message, action) {
  occupes.add(c.id)
  try {
    const { error } = await api.resultat(api.updateDiagnosticLayer(c.id, champs))
    mesure.donneeChangee(c, action, !error)
    if (error) { toast('Le changement n\'a pas été enregistré. Vérifiez votre connexion, puis réessayez.', 'error'); return false }
    await relire()
    toast(message, 'success')
    return true
  } finally {
    occupes.delete(c.id)
  }
}
const allumer = (c, oui) => changer(c, { enabled: oui }, oui ? `L'assistant lit de nouveau « ${c.label} ».` : `L'assistant ne lit plus « ${c.label} ».`, oui ? 'enabled' : 'disabled')
function regler(c) {
  reglee.value = c
  reglage.value = true
}
const enregistrer = (champs) => changer(reglee.value, champs, 'Le nom et la description sont enregistrés.', 'described')

async function retirer(c) {
  const estFlux = c.popup?.source === 'waze'
  const oui = await confirm({
    title: `Retirer « ${c.label} » ?`,
    message: `${estFlux ? 'L\'assistant ne lira plus ce flux, et son lien est oublié.' : 'L\'assistant ne lira plus ce fichier, qui est supprimé de l\'espace.'} Les réponses déjà données restent telles quelles.`,
    confirmLabel: 'Retirer',
    danger: true,
  })
  if (!oui) return
  occupes.add(c.id)
  try {
    const { error } = await api.resultat(api.deleteDiagnosticLayer(c.id))
    mesure.donneeChangee(c, 'removed', !error)
    if (error) { toast('Cette donnée n\'a pas pu être retirée. Vérifiez votre connexion, puis réessayez.', 'error'); return }
    await relire()
    toast(`« ${c.label} » est retiré des données de l'espace.`, 'success')
  } finally {
    occupes.delete(c.id)
  }
}
</script>

<template>
  <div class="overflow-y-auto" data-donnees>
    <div class="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-8 sm:px-8">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div class="flex max-w-xl flex-col gap-2">
          <h2 class="font-heading text-2xl font-semibold tracking-tight text-balance">Les données de l'assistant</h2>
          <p class="text-pretty text-muted-foreground">
            Tout ce qu'il lit pour répondre<template v-if="territoire.territoire.value?.nom"> sur {{ territoire.territoire.value.nom }}</template>. Il cite la source de chaque chiffre dans ses réponses.
          </p>
        </div>
        <Button v-if="territoire.etat.value === 'pret'" class="shrink-0 self-start sm:self-auto" data-action="ajouter-donnees" @click="ajout = true">
          <Icone :icone="Add01Icon" data-icon="inline-start" />Ajouter des données
        </Button>
      </header>

      <EtatTerritoire v-if="territoire.etat.value !== 'pret' && territoire.etat.value !== 'lecture'" />

      <template v-else>
        <section class="flex flex-col gap-3" aria-labelledby="dg-titre-fichiers" data-section="fichiers">
          <div>
            <h3 id="dg-titre-fichiers" class="text-sm font-medium">Ajoutées par la collectivité</h3>
            <p class="text-sm text-pretty text-muted-foreground">Vos fichiers et vos flux. Ils ne servent qu'à cet espace, et seuls ses administrateurs les voient.</p>
          </div>
          <CarteListe :chargement="territoire.etat.value === 'lecture'" :lignes="2" etiquette="Données ajoutées par la collectivité">
            <template v-if="!fichiers.length" #etat>
              <EtatVide :icone="Upload04Icon" titre="Aucune donnée ajoutée" texte="Déposez vos relevés, vos remontées d'habitants ou un export Strava Metro : l'assistant les lira avec les données du territoire.">
                <Button variant="outline" @click="fichier = true"><Icone :icone="Add01Icon" data-icon="inline-start" />Ajouter un fichier</Button>
              </EtatVide>
            </template>
            <LigneCouche
              v-for="c in fichiers" :key="c.id" :couche="c" :occupe="occupes.has(c.id)"
              @allumer="allumer(c, $event)" @regler="regler(c)" @retirer="retirer(c)"
            />
          </CarteListe>
        </section>

        <section v-if="modules.length" class="flex flex-col gap-3" aria-labelledby="dg-titre-modules" data-section="modules">
          <div>
            <h3 id="dg-titre-modules" class="text-sm font-medium">Publiées par l'espace sur Open Projets</h3>
            <p class="text-sm text-pretty text-muted-foreground">Relues à chaque question, telles qu'elles sont publiées. Ce qui n'est pas publié n'est pas lu.</p>
          </div>
          <CarteListe etiquette="Données publiées par l'espace">
            <Item v-for="m in modules" :key="m.cle" role="listitem" :data-module-lu="m.module">
              <ItemMedia>
                <span :class="['flex size-10 items-center justify-center rounded-2xl [&_svg]:size-5', TEINTES[m.module]]" aria-hidden="true"><Icone :icone="m.page.icone" /></span>
              </ItemMedia>
              <ItemContent class="min-w-0">
                <ItemTitle class="font-sans">{{ m.label }}</ItemTitle>
                <ItemDescription class="text-[0.8rem]">Module {{ m.page.libelle }}</ItemDescription>
              </ItemContent>
            </Item>
          </CarteListe>
        </section>

        <section class="flex flex-col gap-3" aria-labelledby="dg-titre-territoire" data-section="territoire">
          <div>
            <h3 id="dg-titre-territoire" class="text-sm font-medium">Suivies par Open Projets pour le territoire</h3>
            <p class="text-sm text-pretty text-muted-foreground">Recueillies et mises à jour pour toutes les communes du territoire, sans rien à faire de votre côté.</p>
          </div>
          <CarteListe :chargement="territoire.etat.value === 'lecture'" :lignes="4" etiquette="Données suivies pour le territoire">
            <Item v-for="l in suivies" :key="l.cle" role="listitem" :data-couche-territoire="l.cle">
              <ItemContent class="min-w-0">
                <ItemTitle class="font-sans">{{ l.label }}</ItemTitle>
                <ItemDescription class="text-[0.8rem]">{{ [l.source, l.periode].filter(Boolean).join(', ') }}</ItemDescription>
              </ItemContent>
              <ItemActions class="shrink-0 text-right text-sm tabular-nums">
                <template v-if="l.count"><span class="font-medium">{{ nombre(l.count) }}</span>&nbsp;<span class="text-muted-foreground">{{ accord(l.count, 'élément', 'éléments') }}</span></template>
                <span v-else class="text-muted-foreground">Lu à la demande</span>
              </ItemActions>
            </Item>
          </CarteListe>
        </section>
      </template>
    </div>

    <AjoutDonnees v-model="ajout" :waze="waze" @choisir="choisir" />
    <FormulaireFichier v-model="fichier" @ajoute="relire" />
    <FormulaireWaze v-model="flux" :remplace="waze" @relie="relire" />
    <ReglageCouche v-model="reglage" :couche="reglee" :enregistrer="enregistrer" />
  </div>
</template>
