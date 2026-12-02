<script setup>
import { ref, watch } from 'vue'
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@console/components/ui/alert-dialog'
import { Button } from '@console/components/ui/button'
import { etat } from './affichage.js'

/* La fenêtre qui demande confirmation avant un geste qui ne se défait pas.
 * Le texte affiché reste celui de la dernière demande pendant la fermeture,
 * pour qu'il ne s'efface pas sous les yeux. */
const affichee = ref(null)
watch(() => etat.demande, (d) => { if (d) affichee.value = d })
const fermer = (ouverte) => { if (!ouverte) etat.demande?.repondre(false) }
</script>

<template>
  <AlertDialog :open="!!etat.demande" @update:open="fermer">
    <AlertDialogContent id="adm-confirmation">
      <div class="grid gap-2">
        <AlertDialogTitle class="text-lg font-semibold">{{ affichee?.titre }}</AlertDialogTitle>
        <AlertDialogDescription :class="affichee?.texte ? 'text-pretty text-sm text-muted-foreground' : 'sr-only'">
          {{ affichee?.texte || affichee?.titre }}
        </AlertDialogDescription>
      </div>
      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" data-reponse="non" @click="etat.demande?.repondre(false)">Annuler</Button>
        <Button :variant="affichee?.danger ? 'destructive' : 'default'" data-reponse="oui" @click="etat.demande?.repondre(true)">
          {{ affichee?.bouton }}
        </Button>
      </div>
    </AlertDialogContent>
  </AlertDialog>
</template>
