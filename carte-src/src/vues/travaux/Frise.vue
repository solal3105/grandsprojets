<script setup>
import { useIntervalFn } from '@vueuse/core'
import { computed } from 'vue'
import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Slider } from '@/components/ui/slider'
import { JOUR, jourDAujourdhui, jourEcrit } from '@/lib/donnees/travaux.js'
import { moisCourt } from '@admin/dates.js'
import { pluriel } from '@admin/nombres.js'

/* La frise des chantiers : combien sont ouverts chaque semaine, de trois mois
 * en arrière à neuf mois devant, et le jour que montre la carte. On le
 * choisit au curseur, on revient à aujourd'hui, ou on laisse défiler les
 * semaines pour voir la ville changer. Les jours sont ceux du calendrier,
 * comptés depuis 1970 : `jour * JOUR` est leur minuit UTC, et s'écrit en UTC. */
const props = defineProps({
  chantiers: { type: Array, required: true },
  ouverts: { type: Number, required: true }, // ceux que montrent la carte et la liste ce jour-là
})
const jour = defineModel({ type: Number, required: true }) // en jours depuis 1970

const aujourdhui = jourDAujourdhui()
const ANNEE = jourEcrit(aujourdhui).slice(0, 4)
const DEBUT = aujourdhui - 91
const FIN = aujourdhui + 273
const SEMAINES = Math.ceil((FIN - DEBUT) / 7)

const barres = computed(() => {
  const n = Array.from({ length: SEMAINES }, () => 0)
  for (const c of props.chantiers) {
    const d = c.debut ?? DEBUT
    const f = c.fin ?? FIN
    const a = Math.max(0, Math.floor((d - DEBUT) / 7))
    const b = Math.min(SEMAINES - 1, Math.floor((f - DEBUT) / 7))
    for (let i = a; i <= b; i++) n[i]++
  }
  const max = Math.max(1, ...n)
  return n.map((v) => v / max)
})
const semaineChoisie = computed(() => Math.floor((jour.value - DEBUT) / 7))

const mois = computed(() => {
  const liste = []
  const d = new Date(DEBUT * JOUR)
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + 1)
  // Un mois sur deux : la frise tient dans la largeur du panneau
  while (d.getTime() < FIN * JOUR) {
    const n = d.getTime() / JOUR
    const nom = d.getUTCMonth() === 0 ? String(d.getUTCFullYear()) : moisCourt(jourEcrit(n))
    liste.push({ cle: n, x: ((n - DEBUT) / (FIN - DEBUT)) * 100, nom })
    d.setUTCMonth(d.getUTCMonth() + 2)
  }
  return liste
})

// L'année ne s'écrit que hors de l'année en cours
const libelle = computed(() => {
  if (jour.value === aujourdhui) return 'Aujourd\'hui'
  const annee = jourEcrit(jour.value).startsWith(ANNEE) ? {} : { year: 'numeric' }
  const date = new Date(jour.value * JOUR).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...annee, timeZone: 'UTC' })
  return `Le ${date}`
})
// Ce qu'un lecteur d'écran annonce du curseur : le jour, et ce que la carte en montre
const valeurDite = computed(() => `${libelle.value}, ${pluriel(props.ouverts, 'chantier ouvert', 'chantiers ouverts')}`)

const valeur = computed({ get: () => [jour.value], set: ([v]) => { jour.value = v } })

// Le défilement : une semaine par pas, jusqu'au bout de la frise
const { isActive: defile, pause, resume } = useIntervalFn(() => {
  if (jour.value + 7 > FIN) { pause(); return }
  jour.value += 7
}, 260, { immediate: false })
function lecture() {
  if (defile.value) return pause()
  if (jour.value + 7 > FIN) jour.value = DEBUT
  resume()
}
</script>

<template>
  <div class="rounded-3xl bg-foreground/[0.04] p-4">
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs text-muted-foreground">La carte montre les chantiers ouverts</p>
        <p class="truncate text-sm font-medium first-letter:uppercase">{{ libelle }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <button
          v-if="jour !== aujourdhui"
          type="button"
          class="h-8 rounded-full px-3 text-xs font-medium text-foreground/80 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
          @click="pause(); jour = aujourdhui"
        >
          Aujourd'hui
        </button>
        <button
          type="button"
          class="flex size-8 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105 active:scale-95"
          :aria-label="defile ? 'Arrêter le défilement' : 'Faire défiler les semaines'"
          @click="lecture"
        >
          <Icone :icone="defile ? PauseIcon : PlayIcon" class="size-3.5" />
        </button>
      </div>
    </div>

    <div class="relative mt-4 flex h-14 items-end gap-px" aria-hidden="true">
      <span
        v-for="(h, i) in barres"
        :key="i"
        class="flex-1 rounded-t-[2px] transition-[background-color,height] duration-300"
        :class="i === semaineChoisie ? 'bg-foreground' : i < semaineChoisie ? 'bg-foreground/15' : 'bg-foreground/30'"
        :style="{ height: `${Math.max(4, h * 100)}%` }"
      />
      <span
        class="pointer-events-none absolute -top-1 bottom-0 w-px bg-foreground/40"
        :style="{ left: `${((aujourdhui - DEBUT) / (FIN - DEBUT)) * 100}%` }"
      />
    </div>
    <Slider v-model="valeur" :min="DEBUT" :max="FIN" :step="1" class="mt-2" aria-label="Jour montré sur la carte" :aria-valuetext="valeurDite" />
    <div class="relative mt-2 h-4 text-[0.6875rem] font-medium text-foreground/70" aria-hidden="true">
      <span v-for="m in mois" :key="m.cle" class="absolute -translate-x-1/2" :style="{ left: `${m.x}%` }">{{ m.nom }}</span>
    </div>
  </div>
</template>
