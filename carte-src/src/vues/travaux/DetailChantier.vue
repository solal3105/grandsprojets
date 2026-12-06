<script setup>
import { Motion } from 'motion-v'
import { computed } from 'vue'
import { ArrowUpRight01Icon, Building03Icon, Location01Icon, TrafficLightIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import PastilleStatut from '@/components/PastilleStatut.vue'
import BarreDetail from '@/components/vue/BarreDetail.vue'
import { Button } from '@/components/ui/button'
import { avancement, etatChantier, periodeLongue } from './etat.js'
import { dateLongue } from '@admin/dates.js'

/* Un chantier ouvert dans le panneau : sa nature, son adresse, sa période et
 * où il en est, ce qu'il change pour la circulation, et qui le mène. */
const props = defineProps({
  chantier: { type: Object, required: true },
  couleur: { type: String, required: true },
})
defineEmits(['fermer'])

const etat = computed(() => etatChantier(props.chantier))
const fait = computed(() => avancement(props.chantier))
// La nature au-dessus du nom, sauf quand le nom la dit déjà
const nature = computed(() => {
  const { nature: n, nom } = props.chantier
  return n && !String(nom || '').toLocaleLowerCase('fr').startsWith(n.toLocaleLowerCase('fr')) ? n : ''
})
const entree = (i) => ({ initial: { opacity: 0, y: 10, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { delay: 0.06 + i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] } })
</script>

<template>
  <article class="pt-1">
    <BarreDetail retour="Tous les chantiers" @fermer="$emit('fermer')" />

    <Motion v-bind="entree(0)" class="mt-4 flex items-start gap-3.5">
      <IconeDonnee :icone="chantier.icone" :couleur="couleur" plein class="size-12 rounded-2xl text-lg shadow-sm" />
      <div class="min-w-0 flex-1 pt-0.5">
        <p v-if="nature" class="text-[0.8125rem] font-medium text-muted-foreground">{{ nature }}</p>
        <h3 class="font-heading text-[1.5rem] leading-[1.15] font-semibold tracking-tight text-balance">{{ chantier.nom }}</h3>
      </div>
    </Motion>

    <Motion v-if="chantier.adresse || chantier.commune" v-bind="entree(1)" as="p" class="mt-4 flex items-start gap-2 text-[0.9375rem]">
      <Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span>{{ [chantier.adresse, chantier.commune].filter((v, i, t) => v && t.indexOf(v) === i).join(', ') }}</span>
    </Motion>

    <Motion v-bind="entree(2)" class="mt-5 rounded-3xl bg-foreground/[0.04] p-4">
      <div class="flex items-center justify-between gap-2">
        <PastilleStatut :libelle="etat.nom" :couleur="etat.teinte" />
        <span class="text-[0.8125rem] font-medium">{{ etat.phrase }}</span>
      </div>
      <div v-if="fait != null" class="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10">
        <Motion
          class="h-full rounded-full bg-foreground"
          :initial="{ width: '0%' }"
          :animate="{ width: `${fait * 100}%` }"
          :transition="{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }"
        />
      </div>
      <p class="mt-3 text-[0.8125rem] text-muted-foreground">{{ periodeLongue(chantier) }}</p>
    </Motion>

    <Motion v-if="chantier.mesures.length" v-bind="entree(3)" class="mt-5">
      <h4 class="flex items-center gap-2 text-[0.8125rem] font-medium text-muted-foreground"><Icone :icone="TrafficLightIcon" class="size-4" />Pour la circulation</h4>
      <ul class="mt-2 flex flex-wrap gap-1.5">
        <li v-for="m in chantier.mesures" :key="m" class="rounded-full border px-3 py-1 text-[0.8125rem]">{{ m }}</li>
      </ul>
    </Motion>

    <Motion v-if="chantier.description" v-bind="entree(4)" as="p" class="mt-5 text-[0.9375rem] leading-relaxed text-foreground/80">
      {{ chantier.description }}
    </Motion>

    <Motion v-bind="entree(5)" class="mt-5 space-y-3">
      <p v-if="chantier.intervenant" class="flex items-start gap-2 text-[0.8125rem]">
        <Icone :icone="Building03Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <span><span class="text-muted-foreground">Mené par </span>{{ chantier.intervenant }}</span>
      </p>
      <Button v-if="chantier.contact" as="a" :href="chantier.contact" target="_blank" rel="noopener noreferrer" variant="outline">
        Contacter le service
        <Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" />
      </Button>
      <p v-if="chantier.majLe" class="text-xs text-muted-foreground">Informations mises à jour le {{ dateLongue(chantier.majLe) }}</p>
    </Motion>
  </article>
</template>
