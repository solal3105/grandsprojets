<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Alert02Icon } from '@hugeicons/core-free-icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { toast } from '@/lib/messages.js'
import { adresseDeConnexion, store } from '@/lib/store.js'

/* La session fermée pendant une saisie (lib/store.js) : la page et ce qui y
 * est saisi restent. On se reconnecte dans un autre onglet ; supabase-js fait
 * passer la nouvelle session à celui-ci, et l'avis s'efface de lui-même. */
const route = useRoute()
const router = useRouter()
const connexion = computed(() => adresseDeConnexion('session', router.resolve(route.fullPath).href))
watch(() => store.sessionPerdue, (perdue, avant) => {
  if (avant && !perdue) toast('Votre session est rouverte : vous pouvez enregistrer.', 'success')
})
</script>

<template>
  <Alert v-if="store.sessionPerdue" variant="warning" class="sticky top-[68px] z-30 mb-5 md:top-4">
    <Icone :icone="Alert02Icon" />
    <AlertTitle>Votre session s'est fermée</AlertTitle>
    <AlertDescription>
      Ce que vous avez saisi reste sur cette page, mais rien ne peut être enregistré sans session. Reconnectez-vous dans un nouvel onglet, puis revenez ici : la page reprendra la session d'elle-même.
    </AlertDescription>
    <!-- Hors de la description, qui souligne ses liens et les fonce au survol -->
    <Button as="a" :href="connexion" target="_blank" rel="noopener" size="sm" class="col-start-2 mt-3 justify-self-start">
      Me reconnecter dans un nouvel onglet
    </Button>
  </Alert>
</template>
