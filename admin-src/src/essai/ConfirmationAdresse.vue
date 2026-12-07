<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircleIcon, MailValidation01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { confirmer } from './visiteur.js'

/* Le lien reçu par e-mail ouvre l'essai avec `?confirmer=` : l'adresse ne se
 * confirme qu'au clic, car les antivirus de messagerie visitent les liens
 * reçus (la même règle que la connexion, lien-connexion.mjs). Le lien vaut sur
 * n'importe quel appareil : le visiteur y retrouve son essai et ses questions.
 * Fermer la fenêtre retire le jeton de l'adresse ; l'essai s'ouvre alors. */
const route = useRoute()
const router = useRouter()
const jeton = computed(() => (typeof route.query.confirmer === 'string' ? route.query.confirmer : ''))
const etape = ref('demande')
const message = ref('')

const ouvert = computed({
  get: () => Boolean(jeton.value),
  set: (o) => {
    if (o) return
    const { confirmer: _jeton, ...reste } = route.query
    router.replace({ query: reste })
    etape.value = 'demande'
  },
})

async function valider() {
  etape.value = 'envoi'
  try {
    await confirmer(jeton.value)
    etape.value = 'faite'
  } catch (e) {
    message.value = e.message
    etape.value = 'echec'
  }
}
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent class="gap-6 rounded-[28px] p-7 sm:max-w-md" :show-close-button="etape !== 'envoi'" data-confirmation>
      <DialogHeader class="gap-3">
        <span
          :class="['flex size-11 items-center justify-center rounded-2xl [&_svg]:size-5', etape === 'echec' ? 'bg-destructive/10 text-destructive' : 'bg-mod-diagnostic/10 text-mod-diagnostic']"
          aria-hidden="true"
        >
          <Icone :icone="etape === 'faite' ? Tick02Icon : etape === 'echec' ? AlertCircleIcon : MailValidation01Icon" />
        </span>
        <template v-if="etape === 'faite'">
          <DialogTitle class="font-heading text-xl">Votre adresse est confirmée</DialogTitle>
          <DialogDescription class="text-[15px] leading-6 text-pretty">Votre essai continue, dix fois plus long. Vous retrouvez vos questions sur chaque appareil où vous ouvrez ce lien.</DialogDescription>
        </template>
        <template v-else-if="etape === 'echec'">
          <DialogTitle class="font-heading text-xl">L'adresse n'a pas été confirmée</DialogTitle>
          <DialogDescription class="text-[15px] leading-6 text-pretty">{{ message }}</DialogDescription>
        </template>
        <template v-else>
          <DialogTitle class="font-heading text-xl">Confirmez votre adresse</DialogTitle>
          <DialogDescription class="text-[15px] leading-6 text-pretty">Votre essai de Diagnostic terrain continue, dix fois plus long, et vous retrouvez vos questions sur cet appareil.</DialogDescription>
        </template>
      </DialogHeader>
      <DialogFooter class="gap-2 sm:justify-start">
        <Button v-if="etape === 'faite' || etape === 'echec'" size="lg" data-action="continuer" @click="ouvert = false">Revenir à l'essai</Button>
        <Button v-else size="lg" :disabled="etape === 'envoi'" data-action="confirmer" @click="valider">
          <Spinner v-if="etape === 'envoi'" data-icon="inline-start" />Confirmer et continuer
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
