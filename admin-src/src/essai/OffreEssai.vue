<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowRight01Icon, Mail01Icon, MailValidation01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import IconeModule from '@/components/IconeModule.vue'
import { DEMANDE_DEMO } from './liens.js'
import * as mesure from './mesure.js'
import { demanderAdresse, visiteur } from './visiteur.js'

/* La fenêtre de l'essai : où en est le crédit, et comment aller plus loin.
 * Sans adresse confirmée, elle propose de la confirmer (l'essai devient dix
 * fois plus long, et se retrouve sur un autre appareil) ; une fois le lien
 * envoyé, elle dit où le trouver ; confirmée et épuisée, elle mène à la
 * demande de démonstration. Elle s'ouvre par la jauge, ou d'elle-même quand
 * une question est retenue faute de crédit. */
const props = defineProps({ territoire: { type: String, default: '' } })

const credit = computed(() => visiteur.credit || { part: 0, epuise: false, confirme: false, email: null })
const utilise = computed(() => Math.min(100, Math.round(credit.value.part * 100)))
const email = ref('')
const envoye = ref('')
const envoi = ref(false)
const erreur = ref('')

// L'étape montrée : ouvert (crédit restant, adresse à confirmer), epuise, envoye, confirme, termine
const etape = computed(() => {
  if (credit.value.confirme) return credit.value.epuise ? 'termine' : 'confirme'
  if (credit.value.stand) return credit.value.epuise ? 'termine' : 'stand'
  if (envoye.value) return 'envoye'
  return credit.value.epuise ? 'epuise' : 'ouvert'
})
const TEXTES = {
  ouvert: {
    titre: 'Votre essai gratuit',
    texte: 'Confirmez votre adresse e-mail : votre essai devient dix fois plus long, et vous retrouvez vos questions sur un autre appareil.',
  },
  epuise: {
    titre: 'Continuez votre essai',
    texte: 'Votre essai gratuit est terminé. Confirmez votre adresse e-mail : il continue, dix fois plus long, et vous retrouvez vos questions sur un autre appareil.',
  },
  envoye: { titre: 'Ouvrez le lien reçu par e-mail', texte: '' },
  confirme: {
    titre: 'Votre essai continue',
    texte: 'Votre adresse est confirmée. Pour voir l\'assistant sur les données de votre collectivité, demandez une démonstration.',
  },
  stand: {
    titre: 'Votre essai sur le stand',
    texte: 'Sur notre stand, votre essai est prolongé, sans adresse à donner. Pour voir l\'assistant sur les données de votre collectivité, demandez une démonstration.',
  },
  termine: {
    titre: 'Vous avez fait le tour de l\'essai',
    texte: 'Pour continuer, demandez une démonstration : nous vous montrons l\'assistant sur les données de votre collectivité.',
  },
}
const texte = computed(() => TEXTES[etape.value])
const aEcrire = computed(() => etape.value === 'ouvert' || etape.value === 'epuise')

watch(() => visiteur.offre, (o) => { if (o) erreur.value = '' })

// Ce qui vient de se passer ; avant cela, l'offre porte l'icône du module
const ICONES = { envoye: Mail01Icon, confirme: MailValidation01Icon, termine: Tick02Icon }

async function envoyer() {
  const adresse = email.value.trim()
  if (!adresse) { erreur.value = 'Écrivez votre adresse e-mail.'; return }
  envoi.value = true
  erreur.value = ''
  try {
    await demanderAdresse(adresse, props.territoire)
    envoye.value = adresse
  } catch (e) {
    erreur.value = e.message
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <Dialog v-model:open="visiteur.offre">
    <DialogContent class="gap-6 rounded-[28px] p-7 sm:max-w-md" data-offre :data-etape="etape">
      <DialogHeader class="gap-3">
        <IconeModule v-if="!ICONES[etape]" module="diagnostic" class="size-12" />
        <span v-else class="flex size-11 items-center justify-center rounded-2xl bg-mod-diagnostic/10 text-mod-diagnostic [&_svg]:size-5" aria-hidden="true">
          <Icone :icone="ICONES[etape]" />
        </span>
        <DialogTitle class="font-heading text-xl">{{ texte.titre }}</DialogTitle>
        <DialogDescription v-if="etape === 'envoye'" class="text-[15px] leading-6 text-pretty">
          Nous avons envoyé un lien à <span class="font-medium text-foreground">{{ envoye }}</span>. Ouvrez-le, sur cet appareil ou un autre, puis cliquez sur « Confirmer et continuer ». Il vaut quarante-huit heures.
        </DialogDescription>
        <DialogDescription v-else class="text-[15px] leading-6 text-pretty">{{ texte.texte }}</DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-2" data-jauge>
        <div class="flex items-baseline justify-between text-sm">
          <span class="font-medium">{{ credit.confirme || credit.stand ? 'Essai prolongé' : 'Essai gratuit' }}</span>
          <span class="text-muted-foreground tabular-nums">{{ credit.epuise ? 'Terminé' : `Utilisé à ${utilise} %` }}</span>
        </div>
        <Progress :model-value="utilise" class="h-2" :aria-label="`Essai utilisé à ${utilise} %`" />
        <p v-if="credit.confirme && credit.email" class="text-sm text-muted-foreground">Adresse confirmée : {{ credit.email }}</p>
      </div>

      <form v-if="aEcrire" class="flex flex-col gap-4" novalidate @submit.prevent="envoyer">
        <Field :data-invalid="Boolean(erreur) || undefined">
          <FieldLabel for="essai-email">Votre adresse e-mail</FieldLabel>
          <Input id="essai-email" v-model="email" type="email" inputmode="email" autocomplete="email" placeholder="prenom.nom@commune.fr" class="h-11" :aria-invalid="Boolean(erreur) || undefined" />
          <FieldError v-if="erreur">{{ erreur }}</FieldError>
          <FieldDescription v-else>Elle ne sert qu'à votre essai.</FieldDescription>
        </Field>
        <Button type="submit" size="lg" :disabled="envoi" data-action="recevoir-lien">
          <Spinner v-if="envoi" data-icon="inline-start" />Recevoir le lien
        </Button>
      </form>

      <div v-else-if="etape === 'envoye'" class="flex flex-wrap gap-2">
        <Button size="lg" data-action="fermer" @click="visiteur.offre = false">Revenir à l'essai</Button>
        <Button variant="ghost" size="lg" data-action="autre-adresse" @click="envoye = ''">Changer d'adresse</Button>
      </div>

      <Button v-else size="lg" as-child data-action="demo">
        <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('offer')">Demander une démonstration<Icone :icone="ArrowRight01Icon" data-icon="inline-end" /></a>
      </Button>
    </DialogContent>
  </Dialog>
</template>
