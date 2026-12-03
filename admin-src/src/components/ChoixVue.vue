<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Location01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import Icone from '@/components/Icone.vue'
import { useTheme } from '@/lib/theme.js'

/* La vue sur laquelle s'ouvre la carte publique d'un espace : on déplace la
 * carte, ou on cherche une commune, et son centre devient celui de l'espace.
 * Le zoom se pose sur un cran entier, celui que la base garde. Le modèle vaut
 * { centre: [lng, lat], zoom }, ou null tant que la vue n'est pas réglée ; la
 * carte s'ouvre alors sur `repli`. Elle montre le fond `fond` pris parmi
 * `fonds`, ou celui du thème. `id` va au champ de recherche, qui porte aussi
 * l'erreur du champ (`invalide`). */
const vue = defineModel({ type: Object, default: null })
const props = defineProps({
  id: { type: String, required: true },
  fonds: { type: Array, default: () => [] },
  fond: { type: String, default: null },
  repli: { type: Object, required: true }, // { centre, zoom }
  invalide: { type: Boolean, default: false },
})
const { carte: outilsCarte } = inject('contexte')
const theme = useTheme()

const FR = {
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl et la molette pour zoomer',
  'CooperativeGesturesHandler.MacHelpText': '⌘ et la molette pour zoomer',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
}
const conteneur = ref(null)
const indisponible = ref(false)
let carte = null

const style = () => outilsCarte.styleForBasemap(outilsCarte.pickBasemap(props.fonds, { preferred: props.fond, theme: theme.value }))
const arrondi = (x) => Math.round(x * 1e6) / 1e6
const memeVue = (a, b) => !!a && !!b && a.zoom === b.zoom && Math.abs(a.centre[0] - b.centre[0]) < 1e-5 && Math.abs(a.centre[1] - b.centre[1]) < 1e-5

// Un geste (glisser, zoomer, une commune choisie) change la vue ; le cadrage d'ouverture, non
let geste = false
function suivre() {
  if (!geste) return
  const z = carte.getZoom()
  if (Math.abs(z - Math.round(z)) > 0.01) { carte.easeTo({ zoom: Math.round(z), duration: 200 }); return }
  geste = false
  const c = carte.getCenter()
  vue.value = { centre: [arrondi(c.lng), arrondi(c.lat)], zoom: Math.round(z) }
}
function montrer(v, animer) {
  if (!carte) return
  const actuelle = { centre: [carte.getCenter().lng, carte.getCenter().lat], zoom: Math.round(carte.getZoom()) }
  if (memeVue(v, actuelle)) return
  carte[animer ? 'easeTo' : 'jumpTo']({ center: v.centre, zoom: v.zoom })
}

onMounted(() => {
  if (!window.maplibregl) { indisponible.value = true; return }
  const depart = vue.value || props.repli
  carte = new window.maplibregl.Map({
    container: conteneur.value,
    style: style(),
    center: depart.centre,
    zoom: depart.zoom,
    attributionControl: false,
    cooperativeGestures: true,
    pitchWithRotate: false,
    dragRotate: false,
    locale: FR,
  })
  carte.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
  carte.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-left')
  carte.on('movestart', (e) => { if (e.originalEvent) geste = true })
  carte.on('moveend', suivre)
})
onBeforeUnmount(() => { carte?.remove(); carte = null })
// Annuler ramène la vue enregistrée : la carte y retourne
watch(vue, (v) => montrer(v || props.repli, true))
watch(() => [props.fond, theme.value, props.fonds], () => carte?.setStyle(style()))

/* ── Chercher une commune ou une adresse (Nominatim, OpenStreetMap) ── */
const recherche = ref('')
const resultats = ref([])
const ouverte = ref(false)
const introuvable = ref(false)
let minuterie = null
let demande = 0
watch(recherche, (q) => {
  clearTimeout(minuterie)
  introuvable.value = false
  if (q.trim().length < 3) { resultats.value = []; ouverte.value = false; return }
  minuterie = setTimeout(() => chercher(q.trim()), 350)
})
async function chercher(q) {
  const numero = ++demande
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=fr&q=${encodeURIComponent(q)}`)
    if (!r.ok || numero !== demande) return
    const lus = await r.json()
    if (numero !== demande) return
    resultats.value = lus.map((x) => {
      const parties = String(x.display_name || '').split(',').map((s) => s.trim())
      return { nom: parties[0], detail: parties.slice(1, 3).join(', '), lng: Number(x.lon), lat: Number(x.lat), emprise: x.boundingbox?.map(Number) }
    })
    introuvable.value = !resultats.value.length
    ouverte.value = true
  } catch (e) {
    console.warn('[administration] recherche d\'un lieu', e)
  }
}
function aller(r) {
  if (!carte) return
  recherche.value = r.nom
  clearTimeout(minuterie)
  ouverte.value = false
  geste = true
  if (r.emprise?.length === 4) {
    const [sud, nord, ouest, est] = r.emprise
    carte.fitBounds([[ouest, sud], [est, nord]], { padding: 40, maxZoom: 15, duration: 900 })
  } else {
    carte.flyTo({ center: [r.lng, r.lat], zoom: 13, duration: 900 })
  }
}
function premier() { if (resultats.value.length) aller(resultats.value[0]) }
</script>

<template>
  <div class="space-y-3">
    <div class="relative" @focusout="(e) => { if (!e.currentTarget.contains(e.relatedTarget)) ouverte = false }">
      <InputGroup class="h-10">
        <InputGroupAddon><Icone :icone="Search01Icon" /></InputGroupAddon>
        <InputGroupInput
          :id="id"
          v-model="recherche"
          type="search"
          autocomplete="off"
          placeholder="Une commune, une adresse"
          :aria-expanded="ouverte"
          :aria-invalid="invalide || undefined"
          :aria-controls="`${id}-resultats`"
          @keydown.enter.prevent="premier"
          @keydown.esc="ouverte = false"
          @focus="ouverte = resultats.length > 0 || introuvable"
        />
      </InputGroup>
      <div v-if="ouverte" :id="`${id}-resultats`" class="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-2xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        <p v-if="introuvable" class="px-3 py-2.5 text-sm text-muted-foreground">Aucun lieu ne porte ce nom.</p>
        <button
          v-for="(r, i) in resultats"
          :key="i"
          type="button"
          class="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted"
          @click="aller(r)"
        >
          <Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span class="min-w-0">
            <span class="block truncate text-sm font-medium">{{ r.nom }}</span>
            <span v-if="r.detail" class="block truncate text-xs text-muted-foreground">{{ r.detail }}</span>
          </span>
        </button>
      </div>
    </div>

    <div v-if="!indisponible" class="relative overflow-hidden rounded-3xl ring-1 ring-foreground/10">
      <div ref="conteneur" role="region" aria-label="Carte : déplacez-la pour choisir la vue d'ouverture" class="h-72 w-full bg-muted sm:h-80" />
      <span class="pointer-events-none absolute top-1/2 left-1/2 size-4 -translate-1/2 rounded-full border-[3px] border-white bg-primary shadow-md" aria-hidden="true" />
    </div>
    <p v-else class="text-sm text-pretty text-muted-foreground">La carte ne s'est pas chargée. Rechargez la page pour régler la vue.</p>
  </div>
</template>
