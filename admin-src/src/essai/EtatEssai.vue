<script setup>
import { computed } from 'vue'
import { ArrowRight01Icon, LocationOffline01Icon, Refresh01Icon, UserLock01Icon, WifiError01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { DEMANDE_DEMO } from './liens.js'
import * as mesure from './mesure.js'

/* Ce que montre l'essai quand il ne peut pas répondre : le territoire n'est
 * pas couvert (absent), l'assistant n'est pas configuré sur ce site
 * (indisponible), il ne répond pas (erreur), l'essai ne s'est pas ouvert
 * (ouverture) ou ce réseau en a ouvert trop aujourd'hui (refuse). */
const props = defineProps({
  etat: { type: String, required: true },
  message: { type: String, default: '' },
})
defineEmits(['relire'])

const ETATS = {
  absent: { icone: LocationOffline01Icon, titre: 'L\'assistant ne couvre pas ce territoire', texte: 'Choisissez votre commune : la page vous dit quel territoire la couvre, ou lesquels sont couverts près de chez vous.' },
  indisponible: { icone: WifiError01Icon, titre: 'L\'essai n\'est pas ouvert sur ce site', texte: 'L\'assistant n\'est pas configuré ici. Essayez-le sur openprojets.com.' },
  erreur: { icone: WifiError01Icon, titre: 'L\'assistant ne répond pas pour le moment', texte: 'Réessayez dans une minute.' },
  ouverture: { icone: WifiError01Icon, titre: 'L\'essai ne s\'est pas ouvert', texte: 'Réessayez dans une minute.' },
  refuse: { icone: UserLock01Icon, titre: 'Beaucoup d\'essais depuis ce réseau aujourd\'hui', texte: 'Revenez demain, ou demandez une démonstration : nous vous montrons l\'assistant sur votre territoire.' },
}
const e = computed(() => ETATS[props.etat] || ETATS.erreur)
const texte = computed(() => (props.etat === 'erreur' || props.etat === 'ouverture') && props.message ? `${props.message}` : e.value.texte)
</script>

<template>
  <div class="flex items-center justify-center overflow-y-auto p-4 sm:p-8" :data-etat-essai="etat">
    <EtatVide :icone="e.icone" :titre="e.titre" :texte="texte" class="max-w-lg">
      <Button v-if="etat === 'erreur' || etat === 'ouverture'" data-action="reessayer" @click="$emit('relire')"><Icone :icone="Refresh01Icon" data-icon="inline-start" />Réessayer</Button>
      <Button v-if="etat === 'absent'" as-child><RouterLink :to="{ name: 'choix' }">Choisir ma commune</RouterLink></Button>
      <Button v-if="etat === 'refuse'" as-child>
        <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('refused')">Demander une démonstration<Icone :icone="ArrowRight01Icon" data-icon="inline-end" /></a>
      </Button>
    </EtatVide>
  </div>
</template>
