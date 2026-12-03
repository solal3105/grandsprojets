<script setup>
import { inject } from 'vue'
import { AlertCircleIcon, MapsLocation01Icon, PlugSocketIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'

/* Ce que montre la conversation tant que le territoire de l'assistant n'est
 * pas lu : l'attente, puis la raison quand il ne peut pas répondre. */
const { territoire } = inject('diagnostic')
const { etat, message, relire } = territoire
</script>

<template>
  <div v-if="etat === 'lecture'" class="flex flex-col gap-4" role="status" aria-label="Lecture du territoire">
    <Skeleton class="h-9 w-4/5" />
    <Skeleton class="h-5 w-3/5" />
    <Skeleton class="mt-6 h-28 w-full rounded-[1.75rem]" />
  </div>
  <EtatVide
    v-else-if="etat === 'absent'" seul :icone="MapsLocation01Icon" titre="L'assistant ne couvre pas encore ce territoire"
    texte="Ses données se préparent territoire par territoire. Écrivez à l'équipe Open Projets pour l'ouvrir sur cet espace."
  />
  <EtatVide
    v-else-if="etat === 'indisponible'" seul :icone="PlugSocketIcon" titre="L'assistant n'est pas encore branché sur ce site"
    texte="Les questions passent par un service à part, que ce site ne joint pas encore. Réessayez plus tard."
  />
  <EtatVide v-else seul :icone="AlertCircleIcon" titre="Le territoire n'a pas pu être lu" :texte="message">
    <Button variant="outline" @click="relire"><Icone :icone="RefreshIcon" data-icon="inline-start" />Réessayer</Button>
  </EtatVide>
</template>
