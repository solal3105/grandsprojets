<script setup>
import { reactive, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import PanneauLateral from '@/components/PanneauLateral.vue'

/* Le nom d'une donnée de l'espace, celui que l'assistant cite dans ses
 * réponses, et la phrase qui lui dit ce qu'elle contient. `enregistrer`
 * reçoit les deux et rend une promesse : le panneau reste ouvert tant qu'elle
 * n'est pas tenue. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({
  couche: { type: Object, default: null },
  enregistrer: { type: Function, required: true },
})

const f = reactive({ nom: '', description: '' })
const erreur = ref('')
const envoi = ref(false)
watch(() => [ouvert.value, props.couche], ([o, c]) => {
  if (!o || !c) return
  f.nom = c.label || ''
  f.description = c.ai_context || ''
  erreur.value = ''
}, { immediate: true })
watch(() => f.nom, (v) => { if (v.trim()) erreur.value = '' })

async function valider() {
  if (!f.nom.trim()) { erreur.value = 'Donnez un nom à cette donnée.'; return }
  envoi.value = true
  try {
    if (await props.enregistrer({ label: f.nom.trim(), ai_context: f.description.trim() })) ouvert.value = false
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <PanneauLateral v-model="ouvert" titre="Renommer et décrire" sous-titre="L'assistant cite cette donnée par son nom, et lit sa description pour savoir quand s'en servir." data-reglage-couche>
    <FieldGroup v-if="couche">
      <Field :data-invalid="erreur ? true : undefined">
        <FieldLabel for="dg-couche-nom">Nom</FieldLabel>
        <Input id="dg-couche-nom" v-model="f.nom" maxlength="120" autocomplete="off" :aria-invalid="!!erreur" />
        <FieldError v-if="erreur">{{ erreur }}</FieldError>
        <FieldDescription v-else>Le nom affiché dans les sources de chaque réponse.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel for="dg-couche-description">Ce que contient cette donnée</FieldLabel>
        <Textarea id="dg-couche-description" v-model="f.description" rows="4" maxlength="600" />
        <FieldDescription>Une ou deux phrases : ce qui a été relevé, par qui, sur quelle période.</FieldDescription>
      </Field>
    </FieldGroup>

    <template #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button :disabled="envoi" data-action="enregistrer-couche" @click="valider">{{ envoi ? 'Enregistrement…' : 'Enregistrer' }}</Button>
    </template>
  </PanneauLateral>
</template>
