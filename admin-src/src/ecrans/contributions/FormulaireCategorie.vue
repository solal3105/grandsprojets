<script setup>
import { computed, inject, ref, watch } from 'vue'
import Bouton from '@console/ui/Bouton.vue'
import Interrupteur from '@console/ui/Interrupteur.vue'
import Segments from '@console/ui/Segments.vue'
import Tiroir from '@console/ui/Tiroir.vue'
import { aide, champ, erreur, etiquette } from '@console/ui/classes.js'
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
  <Tiroir id="cat-form-card" v-model="ouvert" :titre="edition ? 'Modifier la catégorie' : 'Nouvelle catégorie'" :sous-titre="edition ? nomCategorie(categorie) : 'Elle range les projets sur la carte.'">
    <div class="space-y-8">
      <!-- Nom et aperçu du repère -->
      <div class="flex items-start gap-4">
        <span class="mt-7 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[17px] text-white shadow-pill" :style="{ background: f.couleur }" aria-hidden="true">
          <i :class="f.icone" />
        </span>
        <div class="min-w-0 flex-1">
          <label for="cat-name" :class="etiquette">Nom</label>
          <input id="cat-name" v-model="f.nom" type="text" maxlength="60" autocomplete="off" :aria-invalid="!!erreurNom" :class="[champ, 'mt-2 h-11']" placeholder="Ex. : Mobilité">
          <p v-if="erreurNom" :class="erreur">{{ erreurNom }}</p>
          <p v-else :class="aide">
            {{ edition ? 'Ses projets suivent un changement de nom.' : 'Affiché avec une majuscule, comme sur la carte.' }}
          </p>
        </div>
      </div>

      <section>
        <h3 :class="etiquette">Icône</h3>
        <ChoixIcone v-model="f.icone" class="mt-2.5" />
      </section>

      <section>
        <label for="cat-color" :class="etiquette">Couleur</label>
        <div class="mt-2.5 flex items-center gap-3">
          <input id="cat-color" v-model="f.couleur" type="color" class="h-10 w-14 cursor-pointer rounded-lg border border-black/10 bg-white p-1 dark:border-white/15 dark:bg-white/[0.04]">
          <span class="font-mono text-[13px] uppercase text-ink-muted dark:text-white/60">{{ f.couleur }}</span>
        </div>
        <p :class="aide">Celle du repère, des tracés et du bouton de la catégorie sur la carte.</p>
      </section>

      <!-- Style des tracés -->
      <section class="space-y-5">
        <h3 :class="etiquette">Tracés sur la carte</h3>
        <div class="grid grid-cols-2 gap-3" aria-hidden="true">
          <div class="rounded-2xl bg-paper p-3 dark:bg-white/[0.04]">
            <svg viewBox="0 0 170 70" class="h-14 w-full">
              <path id="cat-prev-line" d="M 12,50 C 35,20 55,65 80,38 S 130,18 158,42" fill="none" stroke-linecap="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" />
            </svg>
            <p class="text-center text-[12px] text-ink-muted dark:text-white/60">Ligne</p>
          </div>
          <div class="rounded-2xl bg-paper p-3 dark:bg-white/[0.04]">
            <svg viewBox="0 0 140 90" class="h-14 w-full">
              <path id="cat-prev-polygon" d="M 70,8 L 120,40 L 105,82 L 35,82 L 20,40 Z" stroke-linejoin="round" :stroke="f.couleur" :stroke-width="f.epaisseur" :stroke-opacity="f.opacite" :stroke-dasharray="pointilles" :fill="f.remplir ? fond : 'none'" :fill-opacity="f.remplir ? f.opaciteFond : 0" />
            </svg>
            <p class="text-center text-[12px] text-ink-muted dark:text-white/60">Zone</p>
          </div>
        </div>

        <div>
          <div class="flex justify-between"><label for="cat-weight" :class="etiquette">Épaisseur</label><span id="cat-weight-val" class="text-[13px] tabular-nums text-ink-muted dark:text-white/60">{{ f.epaisseur }} px</span></div>
          <input id="cat-weight" v-model.number="f.epaisseur" type="range" min="1" max="12" step="1" class="mt-2 w-full accent-ink dark:accent-white">
        </div>
        <div>
          <p :class="etiquette">Trait</p>
          <Segments v-model="f.trait" :options="TRAITS" etiquette="Trait des lignes et des contours" class="mt-2" />
        </div>
        <div>
          <div class="flex justify-between"><label for="cat-opacity" :class="etiquette">Opacité du trait</label><span id="cat-opacity-val" class="text-[13px] tabular-nums text-ink-muted dark:text-white/60">{{ pourcent(f.opacite) }}</span></div>
          <input id="cat-opacity" v-model.number="f.opacite" type="range" min="0.1" max="1" step="0.05" class="mt-2 w-full accent-ink dark:accent-white">
        </div>
        <Interrupteur id="cat-fill" v-model="f.remplir" libelle="Remplir les zones" aide="Une couleur de fond à l'intérieur des zones du projet." />
        <div v-if="f.remplir" id="cat-fill-options" class="space-y-5 border-l-2 border-line pl-4 dark:border-white/10">
          <div>
            <label for="cat-fill-color" :class="etiquette">Couleur du fond</label>
            <div class="mt-2 flex items-center gap-3">
              <input id="cat-fill-color" :value="fond" type="color" class="h-10 w-14 cursor-pointer rounded-lg border border-black/10 bg-white p-1 dark:border-white/15 dark:bg-white/[0.04]" @input="f.fond = $event.target.value">
              <span class="font-mono text-[13px] uppercase text-ink-muted dark:text-white/60">{{ fond }}</span>
            </div>
          </div>
          <div>
            <div class="flex justify-between"><label for="cat-fill-opacity" :class="etiquette">Opacité du fond</label><span id="cat-fill-opacity-val" class="text-[13px] tabular-nums text-ink-muted dark:text-white/60">{{ pourcent(f.opaciteFond) }}</span></div>
            <input id="cat-fill-opacity" v-model.number="f.opaciteFond" type="range" min="0.05" max="1" step="0.05" class="mt-2 w-full accent-ink dark:accent-white">
          </div>
        </div>
      </section>

      <!-- Couches -->
      <section>
        <h3 :class="etiquette">Couches affichées avec la catégorie</h3>
        <p :class="aide">Quand on ouvre la catégorie sur la carte, ces couches s'affichent avec ses projets.</p>
        <div v-if="couches.length" id="cat-layers" class="mt-3 flex flex-wrap gap-2">
          <button
            v-for="c in couches"
            :key="c.name"
            type="button"
            :aria-pressed="f.couches.includes(c.name)"
            :data-layer="c.name"
            :class="['adm-toggle-item inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30',
                     f.couches.includes(c.name) ? 'active border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-black/10 text-ink hover:border-black/25 dark:border-white/15 dark:text-white dark:hover:border-white/30']"
            @click="basculerCouche(c.name)"
          >
            <i :class="iconeCategorie({ icon_class: c.icon }, 'fa-solid fa-layer-group')" aria-hidden="true" /> {{ c.name }}
          </button>
        </div>
        <p v-else class="mt-2 text-[13px] text-ink-muted dark:text-white/60">L'espace n'a encore aucune couche.</p>
      </section>
    </div>

    <template #pied>
      <Bouton variante="fantome" taille="sm" class="mr-auto -ml-2" :disabled="envoi" @click="ouvert = false">Annuler</Bouton>
      <Bouton id="cat-form-submit" taille="sm" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : edition ? 'Enregistrer' : 'Créer la catégorie' }}</Bouton>
    </template>
  </Tiroir>
</template>
