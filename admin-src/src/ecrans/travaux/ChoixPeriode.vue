<script setup>
import { computed, ref, watch } from 'vue'
import { parseDate } from '@internationalized/date'
import { useMediaQuery } from '@vueuse/core'
import { Calendar03Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RangeCalendar } from '@/components/ui/range-calendar'
import Icone from '@/components/Icone.vue'
import { jourDe } from './etat.js'

/* La période d'un chantier, choisie sur un calendrier de deux mois (un sur
 * téléphone) : un clic pour le début, un pour la fin. Les dates restent des
 * jours « 2027-03-10 », comme en base ; la fin peut manquer (« À partir du »).
 * Sous le calendrier, la durée et de quoi tout effacer. */
const debut = defineModel('debut', { type: String, default: '' })
const fin = defineModel('fin', { type: String, default: '' })
defineProps({ id: { type: String, default: undefined }, invalide: { type: Boolean, default: false } })

const ouvert = ref(false)
const large = useMediaQuery('(min-width: 640px)')
const lire = (v) => { try { return v ? parseDate(v) : undefined } catch { return undefined } }
const valeur = ref({ start: lire(debut.value), end: lire(fin.value) })
watch([debut, fin], ([d, f]) => { valeur.value = { start: lire(d), end: lire(f) } })

function choisir(v) {
  valeur.value = v
  debut.value = v?.start?.toString() || ''
  fin.value = v?.end?.toString() || ''
}
function effacer() { choisir({ start: undefined, end: undefined }) }

const FORMAT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const dire = (v) => FORMAT.format(jourDe(v))
const libelle = computed(() => {
  if (debut.value && fin.value) return `Du ${dire(debut.value)} au ${dire(fin.value)}`
  if (debut.value) return `À partir du ${dire(debut.value)}`
  if (fin.value) return `Jusqu'au ${dire(fin.value)}`
  return ''
})
// « 3 semaines et 2 jours » : la durée, du premier au dernier jour compris
const duree = computed(() => {
  if (!debut.value || !fin.value) return ''
  const jours = Math.round((jourDe(fin.value) - jourDe(debut.value)) / 86400000) + 1
  if (jours < 14) return `${jours} jour${jours > 1 ? 's' : ''}`
  const semaines = Math.floor(jours / 7)
  const reste = jours % 7
  return `${semaines} semaines${reste ? ` et ${reste} jour${reste > 1 ? 's' : ''}` : ''}`
})
</script>

<template>
  <Popover v-model:open="ouvert">
    <PopoverTrigger as-child>
      <Button
        :id="id"
        variant="outline"
        :aria-invalid="invalide"
        :class="['h-11 w-full justify-start gap-2.5 rounded-3xl px-4 text-left font-normal', !libelle && 'text-muted-foreground']"
      >
        <Icone :icone="Calendar03Icon" class="text-muted-foreground" />
        <span class="truncate">{{ libelle || 'Choisir le début et la fin' }}</span>
        <span v-if="duree" class="ml-auto shrink-0 text-xs text-muted-foreground">{{ duree }}</span>
      </Button>
    </PopoverTrigger>
    <PopoverContent align="start" class="w-auto p-0">
      <RangeCalendar
        :model-value="valeur"
        :number-of-months="large ? 2 : 1"
        :week-starts-on="1"
        locale="fr-FR"
        calendar-label="Période du chantier"
        initial-focus
        @update:model-value="choisir"
      />
      <div class="flex items-center justify-between gap-3 border-t px-3 py-2.5">
        <p class="text-xs text-muted-foreground" aria-live="polite">
          {{ !debut ? 'Cliquez le premier jour du chantier.' : !fin ? 'Cliquez le dernier jour, ou laissez la fin ouverte.' : `Dure ${duree}.` }}
        </p>
        <div class="flex shrink-0 gap-1.5">
          <Button v-if="debut || fin" variant="ghost" size="sm" @click="effacer">Effacer</Button>
          <Button size="sm" @click="ouvert = false">Valider</Button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
