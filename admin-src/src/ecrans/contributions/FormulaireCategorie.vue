<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Button } from '@console/components/ui/button'
import { Input } from '@console/components/ui/input'
import { Label } from '@console/components/ui/label'
import { Slider } from '@console/components/ui/slider'
import ChampInterrupteur from '@console/components/ChampInterrupteur.vue'
import ChoixSegments from '@console/components/ChoixSegments.vue'
import PanneauLateral from '@console/components/PanneauLateral.vue'
import { aide, erreur } from '@console/lib/formulaire.js'
import { iconeCategorie, nomCategorie, styleCategorie } from '@console/lib/categories.js'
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
    <div class="space-y-8">
      <!-- Nom et aperçu du repère -->
      <div class="flex items-start gap-4">
        <span class="mt-6 flex size-10 shrink-0 items-center justify-center rounded-md text-base text-white shadow-sm" :style="{ background: f.couleur }" aria-hidden="true">
          <i :class="f.icone" />
        </span>
        <div class="min-w-0 flex-1">
          <Label for="cat-name">Nom</Label>
          <Input id="cat-name" v-model="f.nom" type="text" maxlength="60" autocomplete="off" :aria-invalid="!!erreurNom" class="mt-2" placeholder="Ex. : Mobilité" />
          <p v-if="erreurNom" :class="erreur">{{ erreurNom }}</p>
          <p v-else :class="aide">
            {{ edition ? 'Ses projets suivent un changement de nom.' : 'Affiché avec une majuscule, comme sur la carte.' }}
          </p>
        </div>
      </div>

      <section>
        <h3 class="text-sm font-medium leading-none">Icône</h3>
        <ChoixIcone v-model="f.icone" class="mt-3" />
      </section>

      <section>
        <Label for="cat-color">Couleur</Label>
        <div class="mt-2 flex items-center gap-3">
          <input id="cat-color" v-model="f.couleur" type="color" class="h-9 w-14 cursor-pointer rounded-md border border-input bg-transparent p-1 shadow-sm">
          <span class="font-mono text-xs uppercase text-muted-foreground">{{ f.couleur }}</span>
        </div>
        <p :class="aide">Celle du repère, des tracés et du bouton de la catégorie sur la carte.</p>
      </section>

      <!-- Style des tracés -->
      <section class="space-y-5">
        <h3 class="text-sm font-medium leading-none">Tracés sur la carte</h3>
        <div class="grid grid-cols-2 gap-3" aria-hidden="true">
          <div class="rounded-lg border bg-muted/40 p-3">
            <svg viewBox="0 0 170 70" class="h-14 w-full">
              <path id="cat-prev-line" d="M 12,50 C 35,20 55,65 80,38 S 130,18 158,42" fill="none" stroke-linecap="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" />
            </svg>
            <p class="text-center text-xs text-muted-foreground">Ligne</p>
          </div>
          <div class="rounded-lg border bg-muted/40 p-3">
            <svg viewBox="0 0 140 90" class="h-14 w-full">
              <path id="cat-prev-polygon" d="M 70,8 L 120,40 L 105,82 L 35,82 L 20,40 Z" stroke-linejoin="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" :fill="f.remplir ? fond : 'none'" :fill-opacity="f.remplir ? f.opaciteFond : 0" />
            </svg>
            <p class="text-center text-xs text-muted-foreground">Zone</p>
          </div>
        </div>

        <div>
          <div class="flex justify-between"><Label for="cat-weight">Épaisseur</Label><span id="cat-weight-val" class="text-xs tabular-nums text-muted-foreground">{{ f.epaisseur }} px</span></div>
          <Slider id="cat-weight" v-model="f.epaisseur" :min="1" :max="12" :step="1" aria-label="Épaisseur du trait" class="mt-3" />
        </div>
        <div>
          <p class="text-sm font-medium leading-none">Trait</p>
          <ChoixSegments v-model="f.trait" :options="TRAITS" etiquette="Trait des lignes et des contours" class="mt-2" />
        </div>
        <div>
          <div class="flex justify-between"><Label for="cat-opacity">Opacité du trait</Label><span id="cat-opacity-val" class="text-xs tabular-nums text-muted-foreground">{{ pourcent(f.opacite) }}</span></div>
          <Slider id="cat-opacity" v-model="f.opacite" :min="0.1" :max="1" :step="0.05" aria-label="Opacité du trait" class="mt-3" />
        </div>
        <ChampInterrupteur id="cat-fill" v-model="f.remplir" libelle="Remplir les zones" aide="Une couleur de fond à l'intérieur des zones du projet." />
        <div v-if="f.remplir" id="cat-fill-options" class="space-y-5 border-l-2 pl-4">
          <div>
            <Label for="cat-fill-color">Couleur du fond</Label>
            <div class="mt-2 flex items-center gap-3">
              <input id="cat-fill-color" :value="fond" type="color" class="h-9 w-14 cursor-pointer rounded-md border border-input bg-transparent p-1 shadow-sm" @input="f.fond = $event.target.value">
              <span class="font-mono text-xs uppercase text-muted-foreground">{{ fond }}</span>
            </div>
          </div>
          <div>
            <div class="flex justify-between"><Label for="cat-fill-opacity">Opacité du fond</Label><span id="cat-fill-opacity-val" class="text-xs tabular-nums text-muted-foreground">{{ pourcent(f.opaciteFond) }}</span></div>
            <Slider id="cat-fill-opacity" v-model="f.opaciteFond" :min="0.05" :max="1" :step="0.05" aria-label="Opacité du fond" class="mt-3" />
          </div>
        </div>
      </section>

      <!-- Couches -->
      <section>
        <h3 class="text-sm font-medium leading-none">Couches affichées avec la catégorie</h3>
        <p :class="aide">Quand on ouvre la catégorie sur la carte, ces couches s'affichent avec ses projets.</p>
        <div v-if="couches.length" id="cat-layers" class="mt-3 flex flex-wrap gap-2">
          <button
            v-for="c in couches"
            :key="c.name"
            type="button"
            :aria-pressed="f.couches.includes(c.name)"
            :data-layer="c.name"
            :class="['adm-toggle-item inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                     f.couches.includes(c.name) ? 'active border-primary bg-primary text-primary-foreground' : 'border-input bg-background hover:bg-accent hover:text-accent-foreground']"
            @click="basculerCouche(c.name)"
          >
            <i :class="[iconeCategorie({ icon_class: c.icon }, 'fa-solid fa-layer-group'), 'text-xs']" aria-hidden="true" /> {{ c.name }}
          </button>
        </div>
        <p v-else class="mt-2 text-sm text-muted-foreground">L'espace n'a encore aucune couche.</p>
      </section>
    </div>

    <template #pied>
      <Button variant="ghost" size="sm" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button id="cat-form-submit" size="sm" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : edition ? 'Enregistrer' : 'Créer la catégorie' }}</Button>
    </template>
  </PanneauLateral>
</template>
