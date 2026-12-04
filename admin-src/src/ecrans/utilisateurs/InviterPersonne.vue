<script setup>
import { ref, watch } from 'vue'
import { SentIcon, UserAdd01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import Icone from '@/components/Icone.vue'
import { ROLES, annoncerInvitation } from './equipe.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Inviter une personne dans l'espace : son adresse et son rôle. Elle reçoit
 * un lien de connexion par courriel ; le message dit ce qui est vraiment
 * arrivé (invitée, relancée, ajoutée, déjà là). */
const ouvert = defineModel({ type: Boolean, default: false })
const props = defineProps({ nomEspace: { type: String, required: true } })
const emit = defineEmits(['invitee'])

const email = ref('')
const role = ref('invited')
const envoi = ref(false)
watch(ouvert, (v) => { if (!v) { email.value = ''; role.value = 'invited' } })

async function inviter() {
  envoi.value = true
  try {
    annoncerInvitation(await api.inviteUser(email.value.trim(), role.value), { toast, nomEspace: props.nomEspace })
    ouvert.value = false
    emit('invitee')
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent id="users-invite-card" class="sm:max-w-lg">
      <form id="invite-form" class="grid gap-6" @submit.prevent="inviter">
        <DialogHeader class="gap-3">
          <span class="flex size-11 items-center justify-center rounded-2xl bg-muted [&_svg]:size-5" aria-hidden="true"><Icone :icone="UserAdd01Icon" /></span>
          <DialogTitle class="font-heading text-xl font-semibold tracking-tight">Inviter une personne</DialogTitle>
          <DialogDescription class="text-pretty">Elle recevra par courriel un lien pour se connecter à l'espace {{ nomEspace }}.</DialogDescription>
        </DialogHeader>

        <Field>
          <FieldLabel for="invite-email">Adresse courriel</FieldLabel>
          <Input id="invite-email" v-model="email" type="email" required autocomplete="off" class="h-10" placeholder="prenom.nom@mairie.fr" />
        </Field>

        <FieldSet class="gap-3">
          <FieldLegend variant="label" class="mb-0">Rôle</FieldLegend>
          <RadioGroup v-model="role" class="grid gap-2">
            <FieldLabel
              v-for="(r, cle) in ROLES"
              :key="cle"
              :data-invite-role="cle"
              class="w-full cursor-pointer items-start gap-3 rounded-3xl bg-input/40 p-4 font-normal ring-1 ring-transparent transition-all hover:bg-input/60 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:ring-primary/40"
            >
              <RadioGroupItem :value="cle" class="mt-0.5" />
              <span class="grid gap-1">
                <span class="flex items-center gap-1.5 text-sm font-medium [&_svg]:size-4"><Icone :icone="r.icone" /> {{ r.libelle }}</span>
                <span class="text-xs leading-snug text-pretty text-muted-foreground">{{ r.texte }}</span>
              </span>
            </FieldLabel>
          </RadioGroup>
          <FieldDescription>Son rôle se change ensuite depuis la liste de l'équipe.</FieldDescription>
          <input id="invite-role-value" type="hidden" :value="role">
        </FieldSet>

        <DialogFooter>
          <Button id="invite-cancel" type="button" variant="ghost" @click="ouvert = false">Annuler</Button>
          <Button id="invite-submit" type="submit" :disabled="envoi">
            <Icone :icone="SentIcon" /> {{ envoi ? 'Envoi…' : 'Envoyer l\'invitation' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
