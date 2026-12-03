<script setup>
import { computed, inject } from 'vue'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import { aujourdhui, avancementDe, etatDe, jourDe, periode } from './etat.js'

/* La frise des chantiers : chacun est une barre entre ses dates, sur neuf
 * mois autour d'aujourd'hui (deux mois passés, six à venir), à la couleur de
 * son avancement, avec le trait d'aujourd'hui. On voit d'un coup d'œil ce
 * qui se chevauche et ce qui arrive. Une barre qui déborde de la fenêtre le
 * montre par une flèche ; un chantier sans dates le dit. Comme la liste, la
 * frise répond à la carte (`choisir`, `survoler`). */
const props = defineProps({
  chantiers: { type: Array, required: true },
  choisi: { type: String, default: null },
})
const emit = defineEmits(['choisir', 'survoler'])
const { formatDate } = inject('contexte')

const ajd = aujourdhui()
const debutFenetre = new Date(ajd.getFullYear(), ajd.getMonth() - 2, 1, 12)
const finFenetre = new Date(ajd.getFullYear(), ajd.getMonth() + 7, 1, 12)
const duree = finFenetre - debutFenetre
const position = (d) => Math.min(100, Math.max(0, ((d - debutFenetre) / duree) * 100))

const MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const mois = Array.from({ length: 9 }, (_, i) => {
  const d = new Date(debutFenetre.getFullYear(), debutFenetre.getMonth() + i, 1, 12)
  const nom = MOIS.format(d).replace('.', '')
  return { cle: i, libelle: nom[0].toUpperCase() + nom.slice(1), annee: d.getMonth() === 0 ? d.getFullYear() : null, gauche: position(d) }
})
const aujourdhuiA = position(ajd)

const barres = computed(() => props.chantiers.map((c) => {
  const debut = jourDe(c.date_debut)
  const fin = jourDe(c.date_fin)
  const etat = etatDe(c.etat)
  const base = { c, etat, nom: c.name || 'Chantier sans nom', dates: periode(c.date_debut, c.date_fin, formatDate), avancement: avancementDe(c) }
  if (!debut && !fin) return { ...base, sansDates: true }
  // Une seule date : la barre court jusqu'au bord de la fenêtre de ce côté
  const de = debut || debutFenetre
  const a = fin || finFenetre
  if (a < debutFenetre) return { ...base, horsFenetre: 'avant' }
  if (de > finFenetre) return { ...base, horsFenetre: 'apres' }
  const gauche = position(de)
  const largeur = Math.max(position(a) - gauche, 1.2)
  // Une barre trop courte pour sa phrase la porte à sa droite
  return { ...base, gauche, largeur, etroite: largeur < 16 && gauche + largeur < 75, coupeAvant: de < debutFenetre, coupeApres: a > finFenetre }
}))
</script>

<template>
  <div class="overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10">
    <div class="no-scrollbar overflow-x-auto">
      <div class="relative min-w-[40rem] [--nom:11rem] sm:[--nom:15rem]" role="list" aria-label="Frise des chantiers">
        <!-- Les mois et le trait d'aujourd'hui, posés sur toute la hauteur -->
        <div class="pointer-events-none absolute inset-y-0 right-4 left-(--nom)" aria-hidden="true">
          <span v-for="m in mois" :key="m.cle" class="absolute inset-y-0 border-l border-dashed border-foreground/8" :style="{ left: `${m.gauche}%` }" />
          <span class="absolute inset-y-0 w-px bg-foreground/70" :style="{ left: `${aujourdhuiA}%` }">
            <span class="absolute top-1.5 left-1/2 -translate-x-1/2 rounded-full bg-foreground px-2 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap text-background">Aujourd'hui</span>
          </span>
        </div>
        <div class="flex h-14 items-end border-b pb-2 pl-(--nom)" aria-hidden="true">
          <div class="relative mr-4 h-5 flex-1">
            <span v-for="m in mois" :key="m.cle" class="absolute pl-1.5 text-xs font-medium text-muted-foreground" :style="{ left: `${m.gauche}%` }">
              {{ m.libelle }}<span v-if="m.annee" class="ml-1 text-foreground/70">{{ m.annee }}</span>
            </span>
          </div>
        </div>

        <div
          v-for="b in barres"
          :key="b.c.id"
          role="listitem"
          :data-id="b.c.id"
          :aria-current="choisi === String(b.c.id) ? 'true' : undefined"
          :class="['grid cursor-pointer grid-cols-[var(--nom)_1fr] items-center border-b last:border-b-0 transition-colors hover:bg-muted/40', choisi === String(b.c.id) && 'bg-muted/60 hover:bg-muted/60']"
          @click="emit('choisir', String(b.c.id))"
          @mouseenter="emit('survoler', String(b.c.id))"
          @mouseleave="emit('survoler', null)"
        >
          <button type="button" class="min-w-0 truncate py-3.5 pr-3 pl-4 text-left text-sm font-medium outline-none focus-visible:underline sm:pl-6" @click.stop="emit('choisir', String(b.c.id))">{{ b.nom }}</button>
          <div class="relative mr-4 h-7">
            <p v-if="b.sansDates" class="absolute inset-y-0 left-2 flex items-center text-xs text-muted-foreground">Sans dates</p>
            <p v-else-if="b.horsFenetre" :class="['absolute inset-y-0 flex items-center gap-1 text-xs text-muted-foreground', b.horsFenetre === 'avant' ? 'left-1' : 'right-1']">
              <Icone v-if="b.horsFenetre === 'avant'" :icone="ArrowLeft01Icon" class="size-3.5" />
              {{ b.avancement.texte }}
              <Icone v-if="b.horsFenetre === 'apres'" :icone="ArrowRight01Icon" class="size-3.5" />
            </p>
            <Tooltip v-else>
              <TooltipTrigger as-child>
                <span
                  :class="['absolute inset-y-0.5 flex items-center overflow-hidden px-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ring-(--trait)/45', b.coupeAvant ? 'rounded-r-full' : b.coupeApres ? 'rounded-l-full' : 'rounded-full', b.c.etat === 'termine' ? 'text-muted-foreground' : 'text-foreground']"
                  :style="{ left: `${b.gauche}%`, width: `${b.largeur}%`, '--trait': b.etat.trait, backgroundColor: 'color-mix(in oklab, var(--trait) 16%, var(--card))' }"
                >
                  <!-- Le temps déjà écoulé du chantier, plus soutenu -->
                  <span v-if="b.avancement.part" class="absolute inset-y-0 left-0 bg-(--trait)/30" :style="{ width: `${b.avancement.part * 100}%` }" aria-hidden="true" />
                  <Icone v-if="b.coupeAvant" :icone="ArrowLeft01Icon" class="relative -ml-1 mr-0.5 size-3 shrink-0" />
                  <span v-if="!b.etroite" class="relative truncate">{{ b.avancement.texte }}</span>
                </span>
              </TooltipTrigger>
              <TooltipContent>{{ b.etat.libelle }} · {{ b.dates }}</TooltipContent>
            </Tooltip>
            <span v-if="b.etroite" class="absolute inset-y-0 flex items-center pl-2 text-xs font-medium whitespace-nowrap text-foreground/80" :style="{ left: `${b.gauche + b.largeur}%` }">{{ b.avancement.texte }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
