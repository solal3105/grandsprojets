<script setup>
import { computed, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import ChampNombre from '@/components/ChampNombre.vue'
import ChoixCouleur from '@/components/ChoixCouleur.vue'
import ChoixIcone from '@/components/ChoixIcone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { couleurDonnee, iconeDonnee } from '@/lib/presentation.js'
import { ICONE_CATEGORIE, cleDe } from './referentiel.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Créer ou régler une catégorie de signalement : son libellé, sa clé
 * technique (tirée du libellé, définitive une fois créée), son icône, sa
 * couleur, la phrase d'aide que l'habitant lit au survol et sa place dans
 * le formulaire. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  categorie: { type: Object, default: null }, // null : nouvelle catégorie
  categories: { type: Array, default: () => [] },
})
const emit = defineEmits(['enregistre'])

const COULEUR = '#6B7280'
const f = ref({})
const cleTouchee = ref(false)
const erreurs = ref({})
const envoi = ref(false)
const edition = computed(() => !!props.categorie)

// Le formulaire repart de la catégorie ouverte à chaque ouverture
watch(ouvert, (v) => {
  if (!v) return
  const c = props.categorie
  f.value = {
    libelle: c?.label || '',
    cle: c?.category_key || '',
    icone: iconeDonnee(c?.icon_class, ICONE_CATEGORIE),
    couleur: couleurDonnee(c?.color, COULEUR),
    aide: c?.help_text || '',
    ordre: c?.sort_order ?? Math.min(99, Math.max(-1, ...props.categories.map((x) => x.sort_order ?? 0)) + 1),
  }
  cleTouchee.value = false
  erreurs.value = {}
}, { immediate: true })

// Tant qu'on ne l'a pas écrite soi-même, la clé suit le libellé
watch(() => f.value.libelle, (l) => {
  erreurs.value.libelle = ''
  if (!edition.value && !cleTouchee.value) f.value.cle = cleDe(l)
})
function ecrireCle(v) {
  cleTouchee.value = true
  erreurs.value.cle = ''
  f.value.cle = v
}

async function enregistrer() {
  const libelle = f.value.libelle.trim()
  const cle = edition.value ? props.categorie.category_key : cleDe(f.value.cle)
  erreurs.value = {
    libelle: libelle ? '' : 'Donnez un libellé à la catégorie.',
    cle: edition.value || cle ? '' : 'Donnez une clé technique : des minuscules, des chiffres et des tirets.',
  }
  if (!edition.value && cle && props.categories.some((c) => c.category_key === cle)) erreurs.value.cle = 'Une autre catégorie porte déjà cette clé : choisissez-en une autre.'
  if (erreurs.value.libelle || erreurs.value.cle) return

  envoi.value = true
  const { error } = await api.resultat(api.upsertParticiperCategory({
    id: props.categorie?.id,
    category_key: cle,
    label: libelle,
    icon_class: f.value.icone,
    color: f.value.couleur,
    help_text: f.value.aide.trim() || null,
    sort_order: f.value.ordre,
    enabled: props.categorie ? props.categorie.enabled : true,
  }))
  envoi.value = false
  if (error) {
    // Créée entre-temps ailleurs : la base refuse la clé en double (23505)
    if (error.code === '23505') { erreurs.value.cle = 'Une autre catégorie porte déjà cette clé : choisissez-en une autre.'; return }
    toast(`La catégorie n'a pas été enregistrée : ${error.message}`, 'error')
    return
  }
  toast(edition.value ? 'Catégorie mise à jour.' : 'Catégorie créée.', 'success')
  ouvert.value = false
  emit('enregistre')
}
</script>

<template>
  <PanneauLateral id="ptc-form" v-model="ouvert" :titre="edition ? 'Modifier la catégorie' : 'Nouvelle catégorie'" :sous-titre="edition ? categorie.label : 'L\'habitant la choisit en signalant.'">
    <FieldGroup>
      <!-- Libellé, avec la catégorie telle que l'habitant la verra -->
      <div class="flex items-start gap-4">
        <TuileIcone :icone="f.icone" :couleur="f.couleur" class="mt-7 size-12 text-lg" />
        <Field :data-invalid="erreurs.libelle ? true : undefined" class="min-w-0 flex-1">
          <FieldLabel for="ptc-label">Libellé</FieldLabel>
          <Input id="ptc-label" v-model="f.libelle" maxlength="80" autocomplete="off" :aria-invalid="!!erreurs.libelle" placeholder="Ex. : Cheminement coupé ou dangereux" />
          <FieldError v-if="erreurs.libelle">{{ erreurs.libelle }}</FieldError>
        </Field>
      </div>

      <Field v-if="!edition" :data-invalid="erreurs.cle ? true : undefined">
        <FieldLabel for="ptc-key">Clé technique</FieldLabel>
        <Input id="ptc-key" :model-value="f.cle" maxlength="40" autocomplete="off" spellcheck="false" class="font-mono" :aria-invalid="!!erreurs.cle" @update:model-value="ecrireCle" />
        <FieldError v-if="erreurs.cle">{{ erreurs.cle }}</FieldError>
        <FieldDescription v-else>Tirée du libellé. Elle ne change plus une fois la catégorie créée.</FieldDescription>
      </Field>

      <FieldSet class="gap-3">
        <FieldLegend variant="label" class="mb-0">Icône</FieldLegend>
        <ChoixIcone v-model="f.icone" />
      </FieldSet>

      <Field>
        <FieldLabel for="ptc-color">Couleur</FieldLabel>
        <ChoixCouleur id="ptc-color" v-model="f.couleur" />
      </Field>

      <Field>
        <FieldLabel for="ptc-help">Phrase d'aide</FieldLabel>
        <Input id="ptc-help" v-model="f.aide" maxlength="160" autocomplete="off" placeholder="Ex. : Trottoir encombré, passage bloqué" />
        <FieldDescription>L'habitant la lit en survolant la catégorie dans le formulaire.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel for="ptc-order">Place dans le formulaire</FieldLabel>
        <ChampNombre id="ptc-order" v-model="f.ordre" :min="0" :max="99" class="w-28!" />
        <FieldDescription>De 0 à 99 : les plus petits nombres passent devant.</FieldDescription>
      </Field>
    </FieldGroup>

    <template #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button id="ptc-save" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : edition ? 'Enregistrer' : 'Créer la catégorie' }}</Button>
    </template>
  </PanneauLateral>
</template>
