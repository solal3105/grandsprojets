<script setup>
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import TuileIcone from '@/components/TuileIcone.vue'
import EspacesSelecteur from './EspacesSelecteur.vue'

/* Les boutons de la carte publique que l'espace affiche, pris au catalogue
 * commun à tous les espaces (table ui_toggles). Le sélecteur d'espace porte
 * sous lui la liste des espaces qu'il propose. Les icônes sont celles des
 * boutons de la carte, enregistrées en classes Font Awesome. */
const actifs = defineModel('boutons', { type: Array, required: true })
const espaces = defineModel('espaces', { type: Array, required: true })
defineProps({
  catalogue: { type: Array, required: true },
  erreurEspaces: { type: String, default: '' },
})

// Le bouton du catalogue qui ouvre le sélecteur d'espace
const SELECTEUR = 'city'

function basculer(cle, oui) {
  actifs.value = oui ? [...actifs.value, cle] : actifs.value.filter((k) => k !== cle)
}
</script>

<template>
  <ul id="st-toggles-list" class="-my-3 divide-y" aria-label="Boutons de la carte publique">
    <li v-for="b in catalogue" :key="b.key" :data-toggle="b.key">
      <div class="flex items-center gap-3.5 py-3">
        <TuileIcone :icone="b.icon" class="size-9 rounded-xl text-[0.85rem]" />
        <div class="min-w-0 flex-1 space-y-0.5">
          <Label :for="`st-toggle-${b.key}`" class="cursor-pointer">{{ b.label }}</Label>
          <p v-if="b.description" :id="`st-toggle-${b.key}-aide`" class="text-xs leading-snug text-pretty text-muted-foreground">{{ b.description }}</p>
        </div>
        <Switch
          :id="`st-toggle-${b.key}`"
          :model-value="actifs.includes(b.key)"
          :aria-describedby="b.description ? `st-toggle-${b.key}-aide` : undefined"
          @update:model-value="basculer(b.key, $event)"
        />
      </div>
      <div v-if="b.key === SELECTEUR && actifs.includes(b.key)" class="pb-5 sm:pl-[3.125rem]">
        <EspacesSelecteur v-model="espaces" :erreur="erreurEspaces" />
      </div>
    </li>
  </ul>
</template>
