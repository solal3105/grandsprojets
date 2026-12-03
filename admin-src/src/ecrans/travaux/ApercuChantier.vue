<script setup>
import { computed, inject } from 'vue'
import { Calendar03Icon, Cancel01Icon, Location01Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses } from './adresses.js'
import { ICONE_CHANTIER, avancementDe, etatDe, periode } from './etat.js'

/* La fiche du chantier choisi, posée sur la carte : ce qu'un habitant en lit
 * (nom, avancement, dates, adresse, description) et, pour un chantier saisi
 * ici, de quoi le modifier. Le formulaire s'en sert aussi d'aperçu (`apercu`). */
const props = defineProps({
  chantier: { type: Object, required: true },
  couleur: { type: String, default: '' },
  lectureSeule: { type: Boolean, default: false },
  // L'aperçu d'un chantier en cours de saisie : ni fermeture, ni modification
  apercu: { type: Boolean, default: false },
})
defineEmits(['fermer'])
const { formatDate } = inject('contexte')
const naviguer = inject('naviguer')

const c = computed(() => props.chantier)
const etat = computed(() => etatDe(c.value.etat))
const dates = computed(() => periode(c.value.date_debut, c.value.date_fin, formatDate))
const avancement = computed(() => avancementDe(c.value))
</script>

<template>
  <article :id="apercu ? undefined : 'tw-apercu'" class="rounded-3xl bg-popover/90 p-4 text-popover-foreground shadow-lg ring-1 ring-foreground/8 backdrop-blur-xl" :aria-label="apercu ? 'Aperçu du chantier sur la carte publique' : `Chantier choisi : ${c.name || 'sans nom'}`">
    <div class="flex items-start gap-3">
      <TuileIcone :icone="c.icon" :couleur="couleur" :repli="ICONE_CHANTIER" />
      <div class="min-w-0 flex-1">
        <h3 class="line-clamp-2 text-sm font-semibold text-pretty">{{ c.name || 'Chantier sans nom' }}</h3>
        <p v-if="c.nature" class="mt-0.5 truncate text-xs text-muted-foreground">{{ c.nature }}</p>
      </div>
      <Button v-if="!apercu" variant="ghost" size="icon-sm" class="-mt-1 -mr-1 shrink-0" aria-label="Fermer la fiche du chantier" @click="$emit('fermer')">
        <Icone :icone="Cancel01Icon" />
      </Button>
    </div>
    <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
      <PastilleEtat :libelle="etat.libelle" :teinte="etat.point" />
      <span class="font-medium">{{ avancement.texte }}</span>
    </div>
    <dl :class="['mt-3 grid gap-1.5 text-xs text-muted-foreground', !apercu && 'max-sm:hidden']">
      <div v-if="dates" class="flex items-center gap-2"><dt class="sr-only">Dates</dt><Icone :icone="Calendar03Icon" class="size-3.5 shrink-0" /><dd class="tabular-nums">{{ dates }}</dd></div>
      <div v-if="c.localisation" class="flex items-center gap-2"><dt class="sr-only">Adresse</dt><Icone :icone="Location01Icon" class="size-3.5 shrink-0" /><dd class="truncate">{{ c.localisation }}</dd></div>
    </dl>
    <p v-if="c.description" :class="['mt-2.5 line-clamp-2 text-xs leading-relaxed text-pretty', !apercu && 'max-sm:hidden']">{{ c.description }}</p>
    <Button v-if="!lectureSeule && !apercu" as="a" :href="adresses.chantier(c.id)" variant="outline" size="sm" class="mt-3 w-full" @click="suivreLien($event, adresses.chantier(c.id), { navigate: naviguer })">
      <Icone :icone="PencilEdit02Icon" /> Modifier le chantier
    </Button>
  </article>
</template>
