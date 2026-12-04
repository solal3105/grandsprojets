<script setup>
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import PanneauLateral from '@/components/PanneauLateral.vue'
import * as mesure from '../lib/mesure.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Le flux Waze for Cities de la collectivité : on colle le lien que donne
 * PartnerHub, le relais le lit une fois pour le vérifier, puis l'assistant le
 * relit à chaque question (alertes des conducteurs et ralentissements). Le
 * lien porte le jeton de la collectivité : il reste en base, jamais dans le
 * navigateur d'un autre ni chez le moteur. */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({ remplace: { type: Boolean, default: false } })
const emit = defineEmits(['relie'])

const lien = ref('')
const erreur = ref('')
const envoi = ref(false)
watch(ouvert, (o) => { if (o) { lien.value = ''; erreur.value = '' } })
watch(lien, () => { erreur.value = '' })

const nombre = (n, un, plusieurs) => `${n.toLocaleString('fr-FR')} ${n > 1 ? plusieurs : un}`

async function relier() {
  if (!lien.value.trim()) { erreur.value = 'Collez le lien de votre flux Waze for Cities.'; return }
  envoi.value = true
  try {
    const r = await api.linkWazeFeed(lien.value.trim())
    mesure.wazeRelie(r.alertes, r.ralentissements, props.remplace)
    toast(`Flux Waze relié : ${nombre(r.alertes, 'alerte', 'alertes')} et ${nombre(r.ralentissements, 'ralentissement', 'ralentissements')} en ce moment.`, 'success')
    ouvert.value = false
    emit('relie')
  } catch (e) {
    erreur.value = e.message
    mesure.ajoutEchoue('waze', 'link')
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <PanneauLateral
    v-model="ouvert" :titre="remplace ? 'Remplacer le flux Waze for Cities' : 'Relier un flux Waze for Cities'"
    sous-titre="Les alertes des conducteurs et les ralentissements, tels qu'au moment de chaque question." data-formulaire-waze
  >
    <FieldGroup>
      <Field :data-invalid="erreur ? true : undefined">
        <FieldLabel for="dg-waze-lien">Lien du flux</FieldLabel>
        <Input id="dg-waze-lien" v-model="lien" type="url" inputmode="url" autocomplete="off" spellcheck="false" :aria-invalid="!!erreur" placeholder="https://www.waze.com/partnerhub-api/…" @keydown.enter.prevent="relier" />
        <FieldError v-if="erreur">{{ erreur }}</FieldError>
        <FieldDescription v-else>
          Dans PartnerHub, ouvrez votre flux de données et copiez son adresse au format JSON.
          <template v-if="remplace">Il remplacera le flux relié aujourd'hui.</template>
        </FieldDescription>
      </Field>
      <p class="text-sm text-pretty text-muted-foreground">
        Le lien porte le code d'accès de votre collectivité : il reste dans l'espace, et seul notre serveur lit le flux.
      </p>
    </FieldGroup>

    <template #pied>
      <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
      <Button :disabled="envoi" data-action="relier-waze" @click="relier">{{ envoi ? 'Vérification du flux…' : 'Relier le flux' }}</Button>
    </template>
  </PanneauLateral>
</template>
