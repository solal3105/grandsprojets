<script setup>
import { computed, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRight01Icon, Copy01Icon, Download04Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { blocs, tableauCsv } from '@/lib/reponse.js'
import EtapesRecherche from './EtapesRecherche.vue'
import TexteReponse from './TexteReponse.vue'

/* Un échange de la conversation : la question, la recherche, la réponse,
 * ses sources, ce qu'on en emporte et les questions qui la prolongent. */
const props = defineProps({
  echange: { type: Object, required: true }, // un rejeu (rejeu.js)
})
const emit = defineEmits(['survol', 'choisir', 'suite'])

const fin = computed(() => props.echange.final)
const termine = computed(() => props.echange.phase === 'terminee')
const copie = ref(false)

const sansRenvois = (t) => t.replace(/\s*\[\[[^\]]+\]\]/g, '').replace(/\n{3,}/g, '\n\n').trim()
async function copier() {
  await navigator.clipboard?.writeText(sansRenvois(fin.value.answer)).catch(() => {})
  copie.value = true
  setTimeout(() => { copie.value = false }, 1600)
}

function telecharger(nom, contenu, type) {
  const url = URL.createObjectURL(new Blob([contenu], { type }))
  Object.assign(document.createElement('a'), { href: url, download: nom }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const tableaux = computed(() => blocs(fin.value.answer, fin.value.refs).blocs.filter((b) => b.type === 'tableau'))
function exporterTableaux() {
  telecharger('tableaux-reponse.csv', '﻿' + tableaux.value.map(tableauCsv).join('\n\n'), 'text/csv')
}
function exporterCouches() {
  const features = props.echange.couches.filter((c) => !c.context).flatMap((c) => c.features.map((f) => ({ ...f, properties: { ...f.properties, couche: c.label } })))
  const zones = props.echange.zones.map((z) => ({ type: 'Feature', properties: { couche: 'Zone étudiée', nom: z.label }, geometry: z.geojson }))
  telecharger('reponse-diagnostic.geojson', JSON.stringify({ type: 'FeatureCollection', features: [...zones, ...features] }), 'application/geo+json')
}
</script>

<template>
  <article class="flex flex-col gap-4">
    <div class="flex justify-end pl-10">
      <p class="rounded-3xl rounded-br-lg bg-muted px-4 py-2.5 text-[15px] leading-6 text-pretty">{{ echange.enregistrement.question }}</p>
    </div>

    <EtapesRecherche :etapes="echange.etapes" :phase="echange.phase" :ecoule="echange.ecoule" />

    <slot name="carte" />

    <TexteReponse
      v-if="echange.texte" :texte="echange.texte" :refs="fin.refs" :en-cours="echange.phase === 'redaction'"
      @survol="emit('survol', $event)" @choisir="emit('choisir', $event)"
    />

    <Transition enter-from-class="opacity-0 translate-y-1" enter-active-class="transition duration-500 ease-out">
      <div v-if="termine" class="flex flex-col gap-5">
        <p class="text-xs leading-5 text-muted-foreground text-pretty">
          <span class="font-medium text-foreground/70">Sources :</span> {{ fin.sources.join(', ') }}.
        </p>

        <div class="-ml-2 flex flex-wrap items-center gap-1">
          <Button size="sm" variant="ghost" @click="copier">
            <HugeiconsIcon :icon="copie ? Tick02Icon : Copy01Icon" data-icon="inline-start" />{{ copie ? 'Copiée' : 'Copier' }}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button size="sm" variant="ghost"><HugeiconsIcon :icon="Download04Icon" data-icon="inline-start" />Emporter</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="w-64">
              <DropdownMenuLabel>Emporter la réponse</DropdownMenuLabel>
              <DropdownMenuItem disabled>Note PDF, branchée à l'intégration</DropdownMenuItem>
              <DropdownMenuItem v-if="tableaux.length" @select="exporterTableaux">Tableaux pour un tableur (CSV)</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem @select="exporterCouches">Zone et objets pour un SIG (GeoJSON)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span class="ml-auto pr-1 text-xs tabular-nums text-muted-foreground">{{ echange.toutesEtapes.length }} étapes, {{ Math.round(echange.enregistrement.ms / 1000) }} s</span>
        </div>

        <nav v-if="fin.suites?.length" aria-label="Pour aller plus loin" class="flex flex-col">
          <p class="mb-1 text-sm font-medium">Pour aller plus loin</p>
          <button
            v-for="s in fin.suites" :key="s" type="button"
            class="group/suite flex items-center gap-3 border-b py-2.5 text-left text-sm text-muted-foreground transition-colors last:border-b-0 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            @click="emit('suite', s)"
          >
            <span class="flex-1 text-pretty">{{ s }}</span>
            <HugeiconsIcon :icon="ArrowRight01Icon" class="size-4 shrink-0 transition-transform group-hover/suite:translate-x-0.5" />
          </button>
        </nav>
      </div>
    </Transition>
  </article>
</template>
