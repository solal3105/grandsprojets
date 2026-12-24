<script setup>
import { mapboxgl } from '@admin/carte/nouvelle.js'
import { computed, onBeforeUnmount, ref } from 'vue'
import { toast } from 'vue-sonner'
import {
  Layers01Icon, Location01Icon, MinusSignIcon, Moon02Icon, PlusSignIcon, Sun03Icon, ThreeDViewIcon, Tick02Icon,
} from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useCarte } from '@/composables/carte.js'
import { useCouchesContexte } from '@/composables/couches-contexte.js'
import { REFUS_DU_CADRE, refusDuCadre } from '@/lib/position.js'
import { useTheme } from '@admin/theme.js'
import { iconeDonnee } from '@admin/presentation.js'

/* Les commandes de la carte, en colonne de verre : zoom (sur ordinateur, le
 * téléphone pince), position du visiteur, carte inclinée, fond de
 * carte et couches de l'espace, thème clair ou sombre. Chacune suit les
 * réglages de l'espace (location, mode3d, basemap, filters, theme). */
const props = defineProps({
  espace: { type: Object, required: true },
  telephone: { type: Boolean, default: false },
})
const fond = defineModel('fond', { type: String, default: null })
const penchee = defineModel('penchee', { type: Boolean, default: false })

const { map } = useCarte()
const { theme, basculer } = useTheme()
const contexte = useCouchesContexte()

const reglage = (cle) => props.espace.reglages.has(cle)
const fonds = computed(() => reglage('basemap'))
const couches = computed(() => (reglage('filters') ? props.espace.couches : []))
const montreeParCategorie = (nom) => contexte.parCategories.value.has(nom) && !contexte.allumees.value.has(nom)

const plans = computed(() => props.espace.fonds.filter((f) => f.kind === 'vector'))
const photos = computed(() => props.espace.fonds.filter((f) => f.kind !== 'vector'))

let repere = null
const localiser = ref(false)
function maPosition() {
  if (!navigator.geolocation) return
  localiser.value = true
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      localiser.value = false
      const m = map.value
      if (!m) return
      const point = [coords.longitude, coords.latitude]
      if (!repere) {
        const el = document.createElement('span')
        el.className = 'repere-position'
        el.setAttribute('aria-label', 'Votre position')
        repere = new mapboxgl.Marker({ element: el })
      }
      repere.setLngLat(point).addTo(m)
      m.flyTo({ center: point, zoom: Math.max(m.getZoom(), 15.5), duration: 1600, essential: true })
    },
    (e) => {
      localiser.value = false
      if (refusDuCadre(e)) toast.warning(REFUS_DU_CADRE, { description: 'Cherchez une adresse, ou déplacez la carte jusqu\'à l\'endroit voulu.' })
      else toast.warning('Votre position n\'est pas disponible', { description: 'Autorisez-la dans votre navigateur, ou cherchez une adresse.' })
    },
    { enableHighAccuracy: true, timeout: 9000 },
  )
}
onBeforeUnmount(() => repere?.remove())

const fondsOuverts = ref(false)
const choisirFond = (nom) => {
  fond.value = nom
  fondsOuverts.value = false
}

const titreFonds = computed(() => (fonds.value && couches.value.length ? 'Fond et couches' : fonds.value ? 'Fond de carte' : 'Couches'))

const BOUTON = 'flex size-10 items-center justify-center text-foreground/80 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:bg-foreground/[0.06] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:opacity-50 [&_svg]:size-[1.15rem]'
const cote = computed(() => (props.telephone ? 'bottom' : 'left'))
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-if="!telephone" class="verre flex flex-col overflow-hidden rounded-2xl">
      <Tooltip>
        <TooltipTrigger as-child>
          <button type="button" :class="BOUTON" aria-label="Zoomer" @click="map?.zoomIn()"><Icone :icone="PlusSignIcon" /></button>
        </TooltipTrigger>
        <TooltipContent :side="cote">Zoomer</TooltipContent>
      </Tooltip>
      <span class="mx-2.5 h-px bg-foreground/8" aria-hidden="true" />
      <Tooltip>
        <TooltipTrigger as-child>
          <button type="button" :class="BOUTON" aria-label="Dézoomer" @click="map?.zoomOut()"><Icone :icone="MinusSignIcon" /></button>
        </TooltipTrigger>
        <TooltipContent :side="cote">Dézoomer</TooltipContent>
      </Tooltip>
    </div>

    <div v-if="reglage('location') || reglage('mode3d') || fonds || couches.length || reglage('theme')" class="verre flex flex-col overflow-hidden rounded-2xl [&>hr:first-child]:hidden">
      <Tooltip v-if="reglage('location')">
        <TooltipTrigger as-child>
          <button type="button" :class="BOUTON" aria-label="Me situer" :disabled="localiser" @click="maPosition">
            <Icone :icone="Location01Icon" :class="localiser && 'animate-pulse'" />
          </button>
        </TooltipTrigger>
        <TooltipContent :side="cote">Me situer</TooltipContent>
      </Tooltip>
      <template v-if="reglage('mode3d')">
        <hr class="mx-2.5 h-px border-0 bg-foreground/8" aria-hidden="true" />
        <Tooltip>
          <TooltipTrigger as-child>
            <button
              type="button"
              :class="[BOUTON, penchee && 'bg-foreground text-background! hover:bg-foreground/90 forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]!']"
              :aria-pressed="penchee"
              aria-label="Incliner la carte"
              @click="penchee = !penchee"
            >
              <Icone :icone="ThreeDViewIcon" />
            </button>
          </TooltipTrigger>
          <TooltipContent :side="cote">{{ penchee ? 'Redresser la carte' : 'Incliner la carte' }}</TooltipContent>
        </Tooltip>
      </template>
      <template v-if="fonds || couches.length">
        <hr class="mx-2.5 h-px border-0 bg-foreground/8" aria-hidden="true" />
        <Popover v-model:open="fondsOuverts">
          <Tooltip>
            <TooltipTrigger as-child>
              <PopoverTrigger as-child>
                <button type="button" :class="BOUTON" :aria-label="titreFonds"><Icone :icone="Layers01Icon" /></button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent :side="cote">{{ titreFonds }}</TooltipContent>
          </Tooltip>
          <PopoverContent :side="cote" align="start" :side-offset="10" class="block max-h-[min(70dvh,560px)] w-72 overflow-y-auto p-2">
            <template v-if="fonds">
              <p class="px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">Plan</p>
              <button
                type="button"
                class="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-muted"
                :aria-pressed="!fond"
                @click="choisirFond(null)"
              >
                <span class="flex size-8 items-center justify-center rounded-lg bg-muted text-xs"><Icone :icone="theme === 'dark' ? Moon02Icon : Sun03Icon" class="size-4" /></span>
                <span class="flex-1">Selon le thème</span>
                <Icone v-if="!fond" :icone="Tick02Icon" class="size-4" />
              </button>
              <button
                v-for="f in plans"
                :key="f.name"
                type="button"
                class="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-muted"
                :aria-pressed="fond === f.name"
                @click="choisirFond(f.name)"
              >
                <span class="flex size-8 items-center justify-center rounded-lg bg-muted text-xs"><i :class="iconeDonnee(f.icon, 'fa-solid fa-map')" aria-hidden="true" /></span>
                <span class="flex-1">{{ f.label || f.name }}</span>
                <Icone v-if="fond === f.name" :icone="Tick02Icon" class="size-4" />
              </button>
              <template v-if="photos.length">
                <p class="px-2 pt-3 pb-1.5 text-xs font-medium text-muted-foreground">Vue du ciel et autres fonds</p>
                <button
                  v-for="f in photos"
                  :key="f.name"
                  type="button"
                  class="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-muted"
                  :aria-pressed="fond === f.name"
                  @click="choisirFond(f.name)"
                >
                  <span class="flex size-8 items-center justify-center rounded-lg bg-muted text-xs"><i :class="iconeDonnee(f.icon, 'fa-solid fa-image')" aria-hidden="true" /></span>
                  <span class="flex-1">{{ f.label || f.name }}</span>
                  <Icone v-if="fond === f.name" :icone="Tick02Icon" class="size-4" />
                </button>
              </template>
            </template>
            <template v-if="couches.length">
              <p class="px-2 pb-1.5 text-xs font-medium text-muted-foreground" :class="fonds ? 'pt-3' : 'pt-1'">Couches</p>
              <label
                v-for="c in couches"
                :key="c.nom"
                class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-sm hover:bg-muted has-disabled:cursor-default"
              >
                <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs"><i :class="c.icone" aria-hidden="true" /></span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate">{{ c.libelle }}</span>
                  <span v-if="montreeParCategorie(c.nom)" class="block text-xs text-muted-foreground">Avec la catégorie choisie</span>
                </span>
                <Switch
                  size="sm"
                  :model-value="contexte.visible(c.nom)"
                  :disabled="montreeParCategorie(c.nom)"
                  :aria-label="c.libelle"
                  @update:model-value="contexte.basculer(c.nom)"
                />
              </label>
            </template>
          </PopoverContent>
        </Popover>
      </template>
      <template v-if="reglage('theme')">
        <hr class="mx-2.5 h-px border-0 bg-foreground/8" aria-hidden="true" />
        <Tooltip>
          <TooltipTrigger as-child>
            <button type="button" :class="BOUTON" :aria-label="theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'" @click="basculer">
              <Icone :icone="theme === 'dark' ? Sun03Icon : Moon02Icon" />
            </button>
          </TooltipTrigger>
          <TooltipContent :side="cote">{{ theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre' }}</TooltipContent>
        </Tooltip>
      </template>
    </div>
  </div>
</template>
