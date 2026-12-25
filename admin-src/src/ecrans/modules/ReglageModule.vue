<script setup>
import { reactive, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import ChoixIcone from '@/components/ChoixIcone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import { ICONES_DE_DEPART, iconeDeLaGamme } from '@/lib/icone-choisie.js'
import { reserveAdministration } from './modeles.js'
import TuileModule from './TuileModule.vue'

/* Le nom et l'icône d'un module, ceux du bouton qui l'ouvre sur la carte
 * publique. `enregistrer` reçoit les deux et rend une promesse : le panneau
 * reste ouvert tant qu'elle n'est pas tenue. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  module: { type: Object, default: null },
  enregistrer: { type: Function, required: true },
})

const f = reactive({ nom: '', icone: '' })
const erreur = ref('')
const envoi = ref(false)
watch(() => [ouvert.value, props.module], ([o, m]) => {
  if (!o || !m) return
  f.nom = m.label || ''
  f.icone = m.icon_class || 'fa-solid fa-layer-group'
  erreur.value = ''
}, { immediate: true })
watch(() => f.nom, (v) => { if (v.trim()) erreur.value = '' })

async function valider() {
  if (!f.nom.trim()) { erreur.value = 'Donnez un nom au module.'; return }
  envoi.value = true
  try {
    if (await props.enregistrer({ label: f.nom.trim(), icon_class: f.icone })) ouvert.value = false
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <PanneauLateral id="mod-form" v-model="ouvert" titre="Modifier le module" :sous-titre="!module ? '' : reserveAdministration(module.module_key) ? `Le nom et l'icône de ${module.label || module.module_key} dans cette page.` : `Le bouton qui ouvre ${module.label || module.module_key} sur la carte publique.`">
    <FieldGroup v-if="module">
      <div class="flex items-start gap-4">
        <TuileModule :cle="module.module_key" :icone="f.icone" class="mt-7 size-12 text-lg" />
        <Field :data-invalid="erreur ? true : undefined" class="min-w-0 flex-1">
          <FieldLabel for="mod-label">Nom affiché</FieldLabel>
          <Input id="mod-label" v-model="f.nom" maxlength="40" autocomplete="off" :aria-invalid="!!erreur" />
          <FieldError v-if="erreur">{{ erreur }}</FieldError>
          <FieldDescription v-else>{{ reserveAdministration(module.module_key) ? 'Le nom du module dans cette page.' : 'Le nom du bouton sur la carte publique.' }}</FieldDescription>
        </Field>
      </div>
      <FieldSet class="gap-3">
        <FieldLegend variant="label" class="mb-0">Icône</FieldLegend>
        <!-- Une icône choisie se rend : le module retrouve celle de la gamme -->
        <Button
          v-if="ICONES_DE_DEPART[module.module_key] && !iconeDeLaGamme(module.module_key, f.icone)"
          type="button" variant="outline" size="sm" class="self-start"
          @click="f.icone = ICONES_DE_DEPART[module.module_key]"
        >Reprendre l'icône d'origine du module</Button>
        <ChoixIcone v-model="f.icone" />
      </FieldSet>
    </FieldGroup>

    <template #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button id="mod-submit" :disabled="envoi" @click="valider">{{ envoi ? 'Enregistrement…' : 'Enregistrer' }}</Button>
    </template>
  </PanneauLateral>
</template>
