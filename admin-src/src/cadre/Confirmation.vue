<script setup>
import { ref, watch } from 'vue'
import { Alert02Icon, HelpCircleIcon } from '@hugeicons/core-free-icons'
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { etat } from '@/lib/messages.js'

/* La fenêtre qui demande confirmation avant un geste qui ne se défait pas.
 * Le texte affiché reste celui de la dernière demande pendant la fermeture,
 * pour qu'il ne s'efface pas sous les yeux. Chaque demande reprend une
 * fenêtre neuve, posée en dernier dans la page : elle passe ainsi au-dessus
 * d'un panneau ouvert après le premier affichage (fiche d'un signalement). */
const affichee = ref(null)
watch(() => etat.demande, (d) => { if (d) affichee.value = d })
const fermer = (ouverte) => { if (!ouverte) etat.demande?.repondre(false) }
</script>

<template>
  <AlertDialog :key="affichee?.numero" :open="!!etat.demande" @update:open="fermer">
    <AlertDialogContent id="adm-confirmation">
      <AlertDialogHeader>
        <AlertDialogMedia :class="affichee?.danger ? 'bg-destructive/10 text-destructive' : ''">
          <Icone :icone="affichee?.danger ? Alert02Icon : HelpCircleIcon" />
        </AlertDialogMedia>
        <AlertDialogTitle>{{ affichee?.titre }}</AlertDialogTitle>
        <AlertDialogDescription :class="affichee?.texte ? 'text-pretty' : 'sr-only'">
          {{ affichee?.texte || affichee?.titre }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button variant="outline" data-reponse="non" @click="etat.demande?.repondre(false)">Annuler</Button>
        <Button :variant="affichee?.danger ? 'destructive' : 'default'" data-reponse="oui" @click="etat.demande?.repondre(true)">
          {{ affichee?.bouton }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
