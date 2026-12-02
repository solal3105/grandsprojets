<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowLeft, Check, FileUp, MapPin, MousePointerClick, Route, Shapes, Trash2, Undo2, X } from 'lucide-vue-next'
import Bouton from '@console/ui/Bouton.vue'
import Segments from '@console/ui/Segments.vue'
import { boutonIcone } from '@console/ui/classes.js'
import { collection, emprise, entitesDe, resumeTrace } from '@console/lib/geo.js'

/* L'emplacement d'un projet : on le dessine sur la carte (points, lignes,
 * zones) ou on importe un fichier GeoJSON. Dans les deux cas la carte montre
 * le tracé tel qu'il sera publié, à la couleur de la catégorie choisie ; en
 * modification, le tracé actuel y est déjà. Le modèle est la liste des
 * entités GeoJSON du tracé. */
const entites = defineModel({ type: Array, required: true })
const props = defineProps({
  centre: { type: Array, required: true },
  zoom: { type: Number, default: 13 },
  couleur: { type: String, default: '#0B0B0C' },
  invalide: { type: Boolean, default: false },
})
const { toast } = inject('contexte')

const OUTILS = {
  marker: { libelle: 'Point', icone: MapPin, consigne: 'Cliquez sur la carte pour poser le point.' },
  line: { libelle: 'Ligne', icone: Route, minimum: 2 },
  polygon: { libelle: 'Zone', icone: Shapes, minimum: 3 },
}
const mode = ref('draw')
const outil = ref(null)
const points = ref([])
const fichier = ref(null)
const conteneur = ref(null)
const entreeFichier = ref(null)
const survol = ref(false)
let carte = null

const modes = [
  { valeur: 'draw', libelle: 'Dessiner sur la carte', attrs: { 'data-mode': 'draw', class: 'cw-loc-toggle__btn' } },
  { valeur: 'file', libelle: 'Importer un fichier', attrs: { 'data-mode': 'file', class: 'cw-loc-toggle__btn' } },
]
const resume = computed(() => resumeTrace(entites.value))
const peutTerminer = computed(() => outil.value && outil.value !== 'marker' && points.value.length >= OUTILS[outil.value].minimum)
const consigne = computed(() => {
  if (!outil.value) return ''
  if (outil.value === 'marker') return OUTILS.marker.consigne
  const min = OUTILS[outil.value].minimum
  if (!points.value.length) return 'Cliquez sur la carte pour poser le premier point.'
  if (points.value.length < min) return `${points.value.length} point${points.value.length > 1 ? 's' : ''} posé${points.value.length > 1 ? 's' : ''}, il en faut au moins ${min}.`
  return `${points.value.length} points posés. Double-cliquez sur le dernier, ou cliquez sur Terminer.`
})

/* ── Carte ── */
const FR = {
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl et la molette pour zoomer',
  'CooperativeGesturesHandler.MacHelpText': '⌘ et la molette pour zoomer',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
}
const vide = { type: 'FeatureCollection', features: [] }

function dessiner() {
  if (!carte?.getSource('trace')) return
  carte.getSource('trace').setData(collection(entites.value))
  const p = points.value
  const enCours = p.map((c) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: {} }))
  if (p.length >= 2) enCours.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: outil.value === 'polygon' && p.length >= 3 ? [...p, p[0]] : p }, properties: {} })
  carte.getSource('encours').setData(collection(enCours))
}
// La liste se passe en argument : juste après une affectation, le modèle
// rend encore l'ancienne valeur tant que le parent ne l'a pas reprise
function cadrer(liste = entites.value, animer = true) {
  const b = emprise(liste)
  if (b && carte) carte.fitBounds(b, { padding: 56, maxZoom: 17, duration: animer ? 600 : 0 })
}
function colorier() {
  if (!carte?.getLayer('trace-ligne')) return
  carte.setPaintProperty('trace-surface', 'fill-color', props.couleur)
  carte.setPaintProperty('trace-ligne', 'line-color', props.couleur)
  carte.setPaintProperty('trace-point', 'circle-color', props.couleur)
  carte.setPaintProperty('encours-ligne', 'line-color', props.couleur)
  carte.setPaintProperty('encours-point', 'circle-stroke-color', props.couleur)
}

onMounted(() => {
  if (!window.maplibregl) { toast('La carte n\'a pas pu se charger : rechargez la page, ou importez un fichier.', 'error'); mode.value = 'file'; return }
  carte = new window.maplibregl.Map({
    container: conteneur.value,
    style: {
      version: 8,
      sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© les contributeurs d\'OpenStreetMap' } },
      layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
    },
    center: props.centre,
    zoom: props.zoom,
    attributionControl: false,
    cooperativeGestures: true,
    doubleClickZoom: false,
    locale: FR,
  })
  carte.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
  carte.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-left')
  carte.on('load', () => {
    carte.addSource('trace', { type: 'geojson', data: vide })
    carte.addSource('encours', { type: 'geojson', data: vide })
    carte.addLayer({ id: 'trace-surface', type: 'fill', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]], paint: { 'fill-color': props.couleur, 'fill-opacity': 0.18 } })
    carte.addLayer({ id: 'trace-ligne', type: 'line', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString', 'Polygon', 'MultiPolygon']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': props.couleur, 'line-width': 3.5 } })
    carte.addLayer({ id: 'trace-point', type: 'circle', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]], paint: { 'circle-radius': 7, 'circle-color': props.couleur, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2.5 } })
    carte.addLayer({ id: 'encours-ligne', type: 'line', source: 'encours', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': props.couleur, 'line-width': 2.5, 'line-dasharray': [2, 1.5] } })
    carte.addLayer({ id: 'encours-point', type: 'circle', source: 'encours', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#ffffff', 'circle-stroke-color': props.couleur, 'circle-stroke-width': 2.5 } })
    dessiner()
    cadrer(entites.value, false)
  })
  carte.on('click', (e) => {
    if (!outil.value) return
    const c = [e.lngLat.lng, e.lngLat.lat]
    if (outil.value === 'marker') {
      entites.value = [...entites.value, { type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: {} }]
      outil.value = null
      return
    }
    points.value = [...points.value, c]
  })
  // Le double-clic ajoute deux fois le même point (un par clic) : on le retire avant de terminer
  carte.on('dblclick', () => {
    if (outil.value !== 'line' && outil.value !== 'polygon') return
    points.value = points.value.slice(0, -1)
    if (peutTerminer.value) terminer()
  })
})
onBeforeUnmount(() => { carte?.remove(); carte = null })

// Le tracé et les points en cours sont toujours remplacés, jamais modifiés en place
watch([entites, points], dessiner)
watch(() => props.couleur, colorier)
watch(outil, (o) => { if (carte) carte.getCanvas().style.cursor = o ? 'crosshair' : '' })

/* ── Dessin ── */
function choisir(cle) {
  if (points.value.length) terminer()
  outil.value = cle
}
function terminer() {
  const p = points.value
  if (outil.value === 'line' && p.length >= 2) {
    entites.value = [...entites.value, { type: 'Feature', geometry: { type: 'LineString', coordinates: p }, properties: {} }]
  } else if (outil.value === 'polygon' && p.length >= 3) {
    entites.value = [...entites.value, { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[...p, p[0]]] }, properties: {} }]
  }
  points.value = []
  outil.value = null
}
function abandonner() { points.value = []; outil.value = null }
function retirerPoint() { points.value = points.value.slice(0, -1) }
function retirerDernier() { entites.value = entites.value.slice(0, -1) }
function toutEffacer() { entites.value = []; fichier.value = null; abandonner() }
function touche(e) {
  if (!outil.value) return
  if (e.key === 'Escape') { e.stopPropagation(); abandonner() }
  if (e.key === 'Enter' && peutTerminer.value) { e.preventDefault(); terminer() }
}

/* ── Fichier ── */
function lireFichier(f) {
  if (!f) return
  if (!/\.(geo)?json$/i.test(f.name)) { toast('Le fichier doit être un GeoJSON (.geojson ou .json).', 'error'); return }
  const lecteur = new FileReader()
  lecteur.onload = () => {
    let lues = []
    try { lues = entitesDe(JSON.parse(lecteur.result)) } catch { toast('Ce fichier n\'est pas un GeoJSON lisible.', 'error'); return }
    if (!lues.length) { toast('Ce fichier ne contient aucun tracé.', 'error'); return }
    const b = emprise(lues)
    if (!b || b.flat().some((v, i) => Math.abs(v) > (i % 2 ? 90 : 180))) {
      toast('Les coordonnées de ce fichier ne sont pas en degrés. Exportez-le en GeoJSON WGS 84 (EPSG:4326) depuis votre logiciel de cartographie.', 'error')
      return
    }
    abandonner()
    entites.value = lues
    fichier.value = { nom: f.name }
    cadrer(lues)
  }
  lecteur.readAsText(f)
}
function deposer(e) { survol.value = false; lireFichier(e.dataTransfer?.files?.[0]) }
function retirerFichier() { fichier.value = null; entites.value = [] }
</script>

<template>
  <div @keydown="touche">
    <Segments v-model="mode" :options="modes" etiquette="Façon de donner l'emplacement" class="cw-loc-toggle" />

    <div v-show="mode === 'file'" id="cw-loc-file" class="mt-4">
      <div v-if="fichier" id="cw-geojson-result" class="flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
        <FileUp class="h-5 w-5 shrink-0 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <p id="cw-geojson-name" class="truncate text-[14px] font-medium text-ink dark:text-white">{{ fichier.nom }}</p>
          <p id="cw-geojson-meta" class="text-[13px] text-ink-muted dark:text-white/60">{{ resume }}, visible sur la carte ci-dessous</p>
        </div>
        <button id="cw-geojson-remove" type="button" :class="boutonIcone" aria-label="Retirer le fichier et son tracé" title="Retirer le fichier" @click="retirerFichier">
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <button
        v-else
        id="cw-geojson-drop"
        type="button"
        :class="['flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-6 py-7 text-center transition-colors duration-200', survol ? 'border-ink/50 bg-paper dark:border-white/50 dark:bg-white/[0.06]' : 'border-black/15 bg-paper/60 hover:border-black/30 dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-white/30']"
        @click="entreeFichier?.click()"
        @dragover.prevent="survol = true"
        @dragleave="survol = false"
        @drop.prevent="deposer"
      >
        <FileUp class="h-5 w-5 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <span class="text-[14px] font-medium text-ink dark:text-white">Déposez un fichier GeoJSON, ou cliquez pour le choisir</span>
        <span class="text-[13px] text-ink-muted dark:text-white/60">Fichier .geojson ou .json, coordonnées en degrés (WGS 84). Il remplace le tracé actuel.</span>
      </button>
      <input id="cw-geojson-file" ref="entreeFichier" type="file" accept=".geojson,.json,application/geo+json,application/json" class="hidden" @change="lireFichier($event.target.files?.[0]); $event.target.value = ''">
    </div>

    <div id="cw-loc-draw" class="mt-4">
      <div :class="['relative h-[360px] overflow-hidden rounded-2xl ring-1 ring-inset sm:h-[420px]', invalide ? 'ring-primary-ink/50' : 'ring-black/[0.08] dark:ring-white/10']">
        <div id="cw-map" ref="conteneur" class="absolute inset-0 bg-paper dark:bg-white/[0.04]" />
        <p v-if="mode === 'draw' && !outil && !entites.length" class="pointer-events-none absolute left-1/2 top-4 z-[1] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-[13px] font-medium text-ink shadow-pill dark:bg-nuit-carte/95 dark:text-white">
          <MousePointerClick class="h-4 w-4" aria-hidden="true" /> Choisissez Point, Ligne ou Zone sous la carte
        </p>
      </div>

      <!-- Barre de dessin -->
      <div v-if="mode === 'draw'" id="cw-draw-toolbar" class="mt-3 flex min-h-[44px] flex-wrap items-center gap-2">
        <template v-if="!outil">
          <div class="flex gap-1.5" role="group" aria-label="Outils de dessin">
            <Bouton v-for="(o, cle) in OUTILS" :key="cle" variante="contour" taille="xs" :class="'cw-dtb__tool'" :data-tool="cle" @click="choisir(cle)">
              <component :is="o.icone" class="h-3.5 w-3.5" aria-hidden="true" /> {{ o.libelle }}
            </Bouton>
          </div>
          <div v-if="entites.length" class="ml-auto flex items-center gap-1">
            <p class="mr-1 text-[13px] text-ink-muted dark:text-white/60">{{ resume }}</p>
            <button id="cw-draw-undo-feat" type="button" :class="boutonIcone" aria-label="Retirer le dernier élément dessiné" title="Retirer le dernier élément" @click="retirerDernier">
              <Undo2 class="h-4 w-4" aria-hidden="true" />
            </button>
            <button id="cw-draw-clear-all" type="button" :class="[boutonIcone, 'hover:!bg-primary-light hover:!text-primary-ink']" aria-label="Effacer tout le tracé" title="Tout effacer" @click="toutEffacer">
              <Trash2 class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </template>
        <template v-else>
          <button id="cw-draw-cancel-tool" type="button" :class="boutonIcone" aria-label="Abandonner ce dessin" title="Abandonner (Échap)" @click="abandonner">
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          </button>
          <p class="flex-1 text-[13px] text-ink-soft dark:text-white/70" aria-live="polite">
            <strong class="font-semibold text-ink dark:text-white">{{ OUTILS[outil].libelle }}.</strong> {{ consigne }}
          </p>
          <Bouton v-if="points.length" id="cw-draw-undo-pt" variante="fantome" taille="xs" @click="retirerPoint">
            <Undo2 class="h-3.5 w-3.5" aria-hidden="true" /> Retirer le dernier point
          </Bouton>
          <Bouton v-if="peutTerminer" id="cw-draw-finish-btn" taille="xs" @click="terminer">
            <Check class="h-3.5 w-3.5" aria-hidden="true" /> Terminer
          </Bouton>
        </template>
      </div>
    </div>
  </div>
</template>
