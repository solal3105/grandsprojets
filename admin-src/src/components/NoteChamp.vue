<script setup>
import { FieldDescription, FieldError } from '@/components/ui/field'

/* Ce qui s'écrit sous un champ : son aide, ou son erreur à la place. L'une
 * et l'autre portent le même `id`, celui que le champ désigne
 * (aria-describedby) : le lecteur d'écran lit au champ ce qui est écrit
 * dessous, et l'erreur dès qu'elle remplace l'aide. L'erreur ne s'annonce pas
 * d'elle-même (FieldError la pose en role="alert") : le formulaire porte le
 * focus sur le premier champ en erreur et dit en un seul message tout ce qui
 * manque, plutôt que plusieurs annonces à la fois qui se couperaient. */
defineProps({
  id: { type: String, required: true },
  erreur: { type: String, default: '' },
})
</script>

<template>
  <FieldError v-if="erreur" :id="id" role="none">{{ erreur }}</FieldError>
  <FieldDescription v-else-if="$slots.default" :id="id"><slot /></FieldDescription>
</template>
