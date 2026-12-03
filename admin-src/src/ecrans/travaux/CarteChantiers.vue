<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cn } from '@/lib/utils.js'
import { pickBasemap, styleForBasemap } from '@/lib/carte.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { emprise } from '@/lib/geo.js'
import { useTheme } from '@/lib/theme.js'
import { ETATS } from './etat.js'

/* Les chantiers de la liste sur le fond de carte de l'espace, chacun à la
 * couleur de son avancement, comme dans la légende. La carte et la liste
 * se répondent : un chantier survolé dans la liste grossit sur la carte, un
 * clic sur la carte choisit le chantier (`choisir`), et le chantier choisi
 * est cadré. Le slot `apercu` se pose sur la carte (la fiche du chantier
 * choisi). Sans WebGL, la carte s'efface : la liste reste utilisable et la fiche
 * du chantier choisi se pose à sa place. */
const props = defineProps({
  collection: { type: Object, required: true },
  survol: { type: String, default: null },
  choisi: { type: String, default: null },
  class: { type: null, default: undefined },
})
const emit = defineEmits(['choisir', 'survoler'])
const { api, store } = inject('contexte')
const theme = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
let map = null
let fonds = []
let fondVille = null
let demontee = false

const SOURCE = 'tw-chantiers'
const COULEUR = ['match', ['get', '_etat'], ...ETATS.flatMap((e) => [e.valeur, e.trait]), ETATS[0].trait]
const etat = (nom) => ['boolean', ['feature-state', nom], false]
const selon = (choisi, survole, sinon) => ['case', etat('choisi'), choisi, etat('survol'), survole, sinon]
const TERMINE = ['==', ['get', '_etat'], 'termine']

function poserCouches() {
  if (!map || map.getSource(SOURCE)) return
  map.addSource(SOURCE, { type: 'geojson', data: props.collection, promoteId: '_id' })
  map.addLayer({ id: 'tw-zones', type: 'fill', source: SOURCE, filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': COULEUR, 'fill-opacity': selon(0.35, 0.3, 0.16) } })
  map.addLayer({
    id: 'tw-lignes', type: 'line', source: SOURCE,
    filter: ['in', ['geometry-type'], ['literal', ['LineString', 'Polygon']]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': COULEUR, 'line-width': selon(7, 6, 4), 'line-opacity': ['case', TERMINE, 0.6, 0.95] },
  })
  map.addLayer({
    id: 'tw-points', type: 'circle', source: SOURCE, filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-color': COULEUR,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, selon(8, 7, 4.5), 15, selon(11, 10, 7)],
      'circle-opacity': ['case', TERMINE, 0.6, 1],
      'circle-stroke-width': selon(3, 2.5, 1.5),
      'circle-stroke-color': theme.value === 'dark' ? '#0a0a0a' : '#ffffff',
    },
  })
  appliquer('survol', null, props.survol)
  appliquer('choisi', null, props.choisi)
}

function cadrer(entites, options = {}) {
  const e = emprise(entites)
  if (map && e) map.fitBounds(e, { padding: 56, maxZoom: 16, duration: 600, ...options })
}

function appliquer(nom, avant, apres) {
  if (!map?.getSource(SOURCE)) return
  if (avant) map.setFeatureState({ source: SOURCE, id: avant }, { [nom]: false })
  if (apres) map.setFeatureState({ source: SOURCE, id: apres }, { [nom]: true })
}

onMounted(async () => {
  if (!window.maplibregl) { indisponible.value = true; return }
  try {
    const { marque, fonds: liste } = await donneesEspace(api, store.city)
    if (demontee || !conteneur.value) return
    fonds = liste
    fondVille = marque?.default_basemap || null
    const vue = vueEspace(marque)
    map = new window.maplibregl.Map({
      container: conteneur.value,
      style: styleForBasemap(pickBasemap(fonds, { preferred: fondVille, theme: theme.value })),
      center: vue.centre,
      zoom: vue.zoom,
      attributionControl: false,
      cooperativeGestures: true,
    })
    map.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    map.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-right')
    map.on('style.load', poserCouches)
    map.once('load', () => cadrer(props.collection.features, { duration: 0 }))
    for (const couche of ['tw-points', 'tw-lignes', 'tw-zones']) {
      map.on('mousemove', couche, (e) => { map.getCanvas().style.cursor = 'pointer'; emit('survoler', String(e.features[0].properties._id)) })
      map.on('mouseleave', couche, () => { map.getCanvas().style.cursor = ''; emit('survoler', null) })
    }
    // Un clic choisit le chantier le plus haut sous le pointeur ; à côté, il retire le choix
    map.on('click', (e) => {
      const touches = map.queryRenderedFeatures(e.point, { layers: ['tw-points', 'tw-lignes', 'tw-zones'].filter((c) => map.getLayer(c)) })
      emit('choisir', touches.length ? String(touches[0].properties._id) : null)
    })
  } catch (e) {
    console.warn('[administration] carte des chantiers', e)
    indisponible.value = true
  }
})

watch(() => props.collection, (geo) => {
  const source = map?.getSource(SOURCE)
  if (!source) return
  source.setData(geo)
  appliquer('choisi', null, props.choisi)
  if (!props.choisi) cadrer(geo.features)
})
watch(() => props.survol, (apres, avant) => appliquer('survol', avant, apres))
watch(() => props.choisi, (apres, avant) => {
  appliquer('choisi', avant, apres)
  // La fiche posée en bas de la carte en couvre la moitié au plus : le chantier se cadre au-dessus
  const bas = Math.min(240, Math.round((map?.getContainer().clientHeight || 0) * 0.5))
  if (apres) cadrer(props.collection.features.filter((f) => f.properties._id === apres), { maxZoom: 15, padding: { top: 56, bottom: bas, left: 40, right: 40 } })
})
watch(theme, (t) => {
  if (!map) return
  const fond = pickBasemap(fonds, { preferred: fondVille, theme: t })
  map.setStyle(styleForBasemap(fond)) // poserCouches rejoue sur style.load
})
onBeforeUnmount(() => { demontee = true; try { map?.remove() } catch { /* carte déjà retirée */ } map = null })
</script>

<template>
  <div v-if="!indisponible" :class="cn('relative isolate overflow-hidden bg-muted', props.class)">
    <!-- MapLibre rend son conteneur « position: relative » : il prend la taille de la carte plutôt que inset-0 -->
    <div ref="conteneur" role="img" aria-label="Les chantiers de la liste sur la carte de l'espace" class="size-full" />
    <ul class="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5" aria-label="Légende">
      <li v-for="e in ETATS.filter((x) => x.valeur !== 'prevu')" :key="e.valeur" class="flex h-7 items-center gap-1.5 rounded-full bg-background/85 px-2.5 text-xs font-medium shadow-sm ring-1 ring-foreground/5 backdrop-blur-md">
        <span class="size-2 rounded-full" :style="{ backgroundColor: e.trait }" aria-hidden="true" />
        {{ e.libelle }}
      </li>
    </ul>
    <slot name="apercu" />
  </div>
  <!-- Sans carte, la fiche du chantier choisi reste à sa place, dans le flux de la page -->
  <div v-else class="[&>*]:static!">
    <slot name="apercu" />
  </div>
</template>
