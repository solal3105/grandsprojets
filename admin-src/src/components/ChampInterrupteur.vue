<script setup>
import { Label } from '@console/components/ui/label'
import { Switch } from '@console/components/ui/switch'

/* Un réglage oui / non : son libellé, une phrase qui dit ce qu'il change, et
 * l'interrupteur à droite (rôle « switch », clavier et lecteurs d'écran inclus). */
const actif = defineModel({ type: Boolean, default: false })
defineProps({
  id: { type: String, required: true },
  libelle: { type: String, required: true },
  aide: { type: String, default: '' },
})
</script>

<template>
  <div class="flex items-start justify-between gap-4">
    <div class="min-w-0 space-y-1">
      <Label :for="id" class="cursor-pointer">{{ libelle }}</Label>
      <p v-if="aide" :id="`${id}-aide`" class="text-[0.8rem] leading-snug text-muted-foreground">{{ aide }}</p>
    </div>
    <Switch :id="id" v-model="actif" :aria-describedby="aide ? `${id}-aide` : undefined" class="mt-0.5" />
  </div>
</template>
