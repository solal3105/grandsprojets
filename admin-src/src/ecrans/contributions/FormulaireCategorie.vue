<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChoixSegments from '@/components/ChoixSegments.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import { iconeCategorie, nomCategorie, styleCategorie } from '@/lib/categories.js'
import ChoixIcone from './ChoixIcone.vue'

/* Créer ou régler une catégorie de projets : son nom, son icône, sa couleur,
 * le style de ses tracés (aperçu en direct) et les couches que la carte
 * affiche quand on l'ouvre. Renommée, ses projets la suivent (le service les
 * déplace avec elle). */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  categorie: { type: Object, default: null }, // null : nouvelle catégorie
  categories: { type: Array, default: () => [] },
  couches: { type: Array, default: () => [] },
})
const emit = defineEmits(['enregistre'])
const { api, toast } = inject('contexte')

const COULEUR = '#6366f1' // celle de l'ancien écran pour une nouvelle catégorie
// « plein » plutôt qu'une valeur vide : un choix vide ne se sélectionne pas
const TRAITS = [
  { valeur: 'plein', libelle: 'Plein', attrs: { class: 'cat-dash-btn', 'data-dash': '' } },
  { valeur: '8,4', libelle: 'Tirets', attrs: { class: 'cat-dash-btn', 'data-dash': '8,4' } },
  { valeur: '2,5', libelle: 'Points', attrs: { class: 'cat-dash-btn', 'data-dash': '2,5' } },
]

const f = ref({})
const erreurNom = ref('')
const envoi = ref(false)

// Le formulaire repart de la catégorie ouverte à chaque ouverture
watch(ouvert, (v) => {
  if (!v) return
  const s = styleCategorie(props.categorie)
  f.value = {
    nom: props.categorie ? nomCategorie(props.categorie) : '',
    icone: props.categorie ? iconeCategorie(props.categorie) : 'fa-solid fa-folder',
    couleur: window.SecurityUtils?.safeColor?.(s.color, COULEUR) || COULEUR,
    epaisseur: Number(s.weight) || 3,
    trait: s.dashArray || 'plein',
    opacite: s.opacity ?? 0.8,
    remplir: !!s.fill,
    fond: window.SecurityUtils?.safeColor?.(s.fillColor, '') || '',
    opaciteFond: s.fillOpacity ?? 0.3,
    couches: Array.isArray(props.categorie?.layers_to_display) ? [...props.categorie.layers_to_display] : [],
  }
  erreurNom.value = ''
}, { immediate: true })

const edition = computed(() => !!props.categorie)
const cle = computed(() => (f.value.nom || '').trim().toLowerCase())
const fond = computed(() => f.value.fond || f.value.couleur)
const pourcent = (v) => `${Math.round(v * 100)} %`
const pointilles = computed(() => (f.value.trait === 'plein' ? undefined : f.value.trait))

watch(() => f.value.nom, () => { erreurNom.value = '' })
function basculerCouche(nom) {
  f.value.couches = f.value.couches.includes(nom) ? f.value.couches.filter((c) => c !== nom) : [...f.value.couches, nom]
}

async function enregistrer() {
  if (!cle.value) { erreurNom.value = 'Donnez un nom à la catégorie.'; return }
  if (props.categories.some((c) => c.category === cle.value && c.category !== props.categorie?.category)) {
    erreurNom.value = 'Une autre catégorie de l\'espace porte déjà ce nom : choisissez-en un autre.'
    return
  }
  // Les réglages de tracé inconnus de ce formulaire sont gardés tels quels
  const styles = { ...styleCategorie(props.categorie), color: f.value.couleur, weight: f.value.epaisseur, opacity: f.value.opacite }
  if (f.value.trait !== 'plein') styles.dashArray = f.value.trait
  else delete styles.dashArray
  if (f.value.remplir) Object.assign(styles, { fill: true, fillColor: fond.value, fillOpacity: f.value.opaciteFond })
  else { delete styles.fill; delete styles.fillColor; delete styles.fillOpacity }
  const donnees = { category: cle.value, icon_class: f.value.icone, layers_to_display: f.value.couches.length ? f.value.couches : null, category_styles: styles }

  envoi.value = true
  try {
    let r
    if (edition.value) {
      r = await api.updateCategory(props.categorie.category, donnees)
    } else {
      // À la fin de la liste ; l'ordre part de 10, le service lit 0 comme « pas d'ordre »
      const dernier = Math.max(0, ...props.categories.map((c) => c.display_order ?? 0))
      r = await api.createCategory({ ...donnees, display_order: dernier + 10 })
    }
    if (!r?.success) throw new Error(r?.error || 'la base a refusé l\'enregistrement')
    const suivis = r.updatedContributions
    toast(edition.value
      ? (suivis ? `Catégorie renommée : ${suivis} projet${suivis > 1 ? 's la suivent' : ' la suit'}` : 'Catégorie enregistrée')
      : 'Catégorie créée', 'success')
    ouvert.value = false
    emit('enregistre')
  } catch (e) {
    toast(`La catégorie n'a pas pu être enregistrée : ${e.message}`, 'error')
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <PanneauLateral id="cat-form-card" v-model="ouvert" :titre="edition ? 'Modifier la catégorie' : 'Nouvelle catégorie'" :sous-titre="edition ? nomCategorie(categorie) : 'Elle range les projets sur la carte.'">
    <FieldGroup>
      <!-- Nom, avec le repère tel qu'il paraîtra sur la carte -->
      <div class="flex items-start gap-4">
        <span class="mt-7 flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg text-white shadow-md" :style="{ background: f.couleur }" aria-hidden="true">
          <i :class="f.icone" />
        </span>
        <Field :data-invalid="erreurNom ? true : undefined" class="min-w-0 flex-1">
          <FieldLabel for="cat-name">Nom</FieldLabel>
          <Input id="cat-name" v-model="f.nom" type="text" maxlength="60" autocomplete="off" :aria-invalid="!!erreurNom" placeholder="Ex. : Mobilité" />
          <FieldError v-if="erreurNom">{{ erreurNom }}</FieldError>
          <FieldDescription v-else>{{ edition ? 'Ses projets suivent un changement de nom.' : 'Affiché avec une majuscule, comme sur la carte.' }}</FieldDescription>
        </Field>
      </div>

      <FieldSet class="gap-3">
        <FieldLegend variant="label" class="mb-0">Icône</FieldLegend>
        <ChoixIcone v-model="f.icone" />
      </FieldSet>

      <Field>
        <FieldLabel for="cat-color">Couleur</FieldLabel>
        <label class="inline-flex h-10 w-fit cursor-pointer items-center gap-3 rounded-3xl bg-input/50 pr-4 pl-1.5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30">
          <input id="cat-color" v-model="f.couleur" type="color" class="pastille-couleur">
          <span class="font-mono text-xs text-muted-foreground uppercase">{{ f.couleur }}</span>
        </label>
        <FieldDescription>Celle du repère, des tracés et du bouton de la catégorie sur la carte.</FieldDescription>
      </Field>

      <FieldSeparator />

      <!-- Style des tracés, avec leur aperçu -->
      <FieldSet>
        <FieldLegend>Tracés sur la carte</FieldLegend>
        <div class="grid grid-cols-2 gap-3" aria-hidden="true">
          <div class="rounded-3xl bg-muted/50 p-3">
            <svg viewBox="0 0 170 70" class="h-14 w-full">
              <path id="cat-prev-line" d="M 12,50 C 35,20 55,65 80,38 S 130,18 158,42" fill="none" stroke-linecap="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" />
            </svg>
            <p class="text-center text-xs text-muted-foreground">Ligne</p>
          </div>
          <div class="rounded-3xl bg-muted/50 p-3">
            <svg viewBox="0 0 140 90" class="h-14 w-full">
              <path id="cat-prev-polygon" d="M 70,8 L 120,40 L 105,82 L 35,82 L 20,40 Z" stroke-linejoin="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" :fill="f.remplir ? fond : 'none'" :fill-opacity="f.remplir ? f.opaciteFond : 0" />
            </svg>
            <p class="text-center text-xs text-muted-foreground">Zone</p>
          </div>
        </div>

        <Field>
          <div class="flex justify-between"><FieldLabel for="cat-weight">Épaisseur</FieldLabel><span id="cat-weight-val" class="text-xs text-muted-foreground tabular-nums">{{ f.epaisseur }} px</span></div>
          <Slider id="cat-weight" :model-value="[f.epaisseur]" :min="1" :max="12" :step="1" aria-label="Épaisseur du trait" @update:model-value="f.epaisseur = $event[0]" />
        </Field>
        <Field>
          <FieldLabel as="p">Trait</FieldLabel>
          <ChoixSegments v-model="f.trait" :options="TRAITS" etiquette="Trait des lignes et des contours" />
        </Field>
        <Field>
          <div class="flex justify-between"><FieldLabel for="cat-opacity">Opacité du trait</FieldLabel><span id="cat-opacity-val" class="text-xs text-muted-foreground tabular-nums">{{ pourcent(f.opacite) }}</span></div>
          <Slider id="cat-opacity" :model-value="[f.opacite]" :min="0.1" :max="1" :step="0.05" aria-label="Opacité du trait" @update:model-value="f.opacite = $event[0]" />
        </Field>
        <ChampInterrupteur id="cat-fill" v-model="f.remplir" libelle="Remplir les zones" aide="Une couleur de fond à l'intérieur des zones du projet." />
        <div v-if="f.remplir" id="cat-fill-options" class="space-y-6 rounded-3xl bg-muted/50 p-4">
          <Field>
            <FieldLabel for="cat-fill-color">Couleur du fond</FieldLabel>
            <label class="inline-flex h-10 w-fit cursor-pointer items-center gap-3 rounded-3xl bg-background pr-4 pl-1.5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30">
              <input id="cat-fill-color" :value="fond" type="color" class="pastille-couleur" @input="f.fond = $event.target.value">
              <span class="font-mono text-xs text-muted-foreground uppercase">{{ fond }}</span>
            </label>
          </Field>
          <Field>
            <div class="flex justify-between"><FieldLabel for="cat-fill-opacity">Opacité du fond</FieldLabel><span id="cat-fill-opacity-val" class="text-xs text-muted-foreground tabular-nums">{{ pourcent(f.opaciteFond) }}</span></div>
            <Slider id="cat-fill-opacity" :model-value="[f.opaciteFond]" :min="0.05" :max="1" :step="0.05" aria-label="Opacité du fond" @update:model-value="f.opaciteFond = $event[0]" />
          </Field>
        </div>
      </FieldSet>

      <FieldSeparator />

      <!-- Couches -->
      <FieldSet class="gap-3">
        <FieldLegend class="mb-0">Couches affichées avec la catégorie</FieldLegend>
        <FieldDescription>Quand on ouvre la catégorie sur la carte, ces couches s'affichent avec ses projets.</FieldDescription>
        <div v-if="couches.length" id="cat-layers" class="flex flex-wrap gap-2">
          <button
            v-for="c in couches"
            :key="c.name"
            type="button"
            :aria-pressed="f.couches.includes(c.name)"
            :data-layer="c.name"
            :class="['adm-toggle-item inline-flex h-9 items-center gap-2 rounded-4xl px-3.5 text-sm font-medium transition-all outline-none select-none active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/30',
                     f.couches.includes(c.name) ? 'active bg-primary text-primary-foreground shadow-sm' : 'bg-input/50 hover:bg-input']"
            @click="basculerCouche(c.name)"
          >
            <i :class="[iconeCategorie({ icon_class: c.icon }, 'fa-solid fa-layer-group'), 'text-xs']" aria-hidden="true" /> {{ c.name }}
          </button>
        </div>
        <p v-else class="text-sm text-muted-foreground">L'espace n'a encore aucune couche.</p>
      </FieldSet>
    </FieldGroup>

    <template #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button id="cat-form-submit" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : edition ? 'Enregistrer' : 'Créer la catégorie' }}</Button>
    </template>
  </PanneauLateral>
</template>
