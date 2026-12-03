<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ArrowLeft01Icon, Cancel01Icon, CursorPointer01Icon, Delete02Icon, FileUploadIcon, Location01Icon, PencilEdit02Icon, PolygonIcon,
  Route01Icon, Tick02Icon, Undo02Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import ChoixSegments from '@/components/ChoixSegments.vue'
import Icone from '@/components/Icone.vue'
import ZoneDepot from '@/components/ZoneDepot.vue'
import { collection, emprise, entitesDe, resumeTrace } from '@/lib/geo.js'
import { useTheme } from '@/lib/theme.js'

/* L'emplacement d'un projet : on le dessine sur la carte (points, lignes,
 * zones) ou on importe un fichier GeoJSON. Dans les deux cas la carte montre
 * le tracé tel qu'il sera publié, sur le fond de la carte publique de
 * l'espace et à la couleur de la catégorie choisie ; en modification, le
 * tracé actuel y est déjà. Le modèle est la liste des entités GeoJSON du
 * tracé. */
const entites = defineModel({ type: Array, required: true })
const props = defineProps({
  espace: { type: Object, required: true }, // { centre, zoom, fonds, fondVille }
  couleur: { type: String, default: '#0B0B0C' },
  invalide: { type: Boolean, default: false },
})
const { toast, carte: outilsCarte } = inject('contexte')
const theme = useTheme()

const OUTILS = {
  marker: { libelle: 'Point', icone: Location01Icon, consigne: 'Cliquez sur la carte pour poser le point.' },
  line: { libelle: 'Ligne', icone: Route01Icon, minimum: 2 },
  polygon: { libelle: 'Zone', icone: PolygonIcon, minimum: 3 },
}
const mode = ref('draw')
const outil = ref(null)
const points = ref([])
const fichier = ref(null)
const conteneur = ref(null)
const entreeFichier = ref(null)
let carte = null

const modes = [
  { valeur: 'draw', libelle: 'Dessiner', icone: PencilEdit02Icon, attrs: { 'data-mode': 'draw', class: 'cw-loc-toggle__btn' } },
  { valeur: 'file', libelle: 'Importer un fichier', icone: FileUploadIcon, attrs: { 'data-mode': 'file', class: 'cw-loc-toggle__btn' } },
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

// Le fond de la carte publique de l'espace : celui qu'il a choisi, sinon celui du thème
let fondActuel = null
function fond(t) {
  fondActuel = outilsCarte.pickBasemap(props.espace.fonds, { preferred: props.espace.fondVille, theme: t })
  return outilsCarte.styleForBasemap(fondActuel)
}
// Les couches du tracé, posées sur chaque nouveau fond (un changement de fond les retire)
let premierFond = true
function poserCouches() {
  if (carte.getSource('trace')) return
  carte.addSource('trace', { type: 'geojson', data: vide })
  carte.addSource('encours', { type: 'geojson', data: vide })
  carte.addLayer({ id: 'trace-surface', type: 'fill', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]], paint: { 'fill-color': props.couleur, 'fill-opacity': 0.18 } })
  carte.addLayer({ id: 'trace-ligne', type: 'line', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString', 'Polygon', 'MultiPolygon']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': props.couleur, 'line-width': 3.5 } })
  carte.addLayer({ id: 'trace-point', type: 'circle', source: 'trace', filter: ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]], paint: { 'circle-radius': 7, 'circle-color': props.couleur, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2.5 } })
  carte.addLayer({ id: 'encours-ligne', type: 'line', source: 'encours', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': props.couleur, 'line-width': 2.5, 'line-dasharray': [2, 1.5] } })
  carte.addLayer({ id: 'encours-point', type: 'circle', source: 'encours', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#ffffff', 'circle-stroke-color': props.couleur, 'circle-stroke-width': 2.5 } })
  dessiner()
  if (premierFond) { premierFond = false; cadrer(entites.value, false) }
}

onMounted(() => {
  if (!window.maplibregl) { toast('La carte n\'a pas pu se charger : rechargez la page, ou importez un fichier.', 'error'); mode.value = 'file'; return }
  carte = new window.maplibregl.Map({
    container: conteneur.value,
    style: fond(theme.value),
    center: props.espace.centre,
    zoom: props.espace.zoom,
    attributionControl: false,
    cooperativeGestures: true,
    doubleClickZoom: false,
    locale: FR,
  })
  carte.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
  carte.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-left')
  carte.on('style.load', poserCouches)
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
// Le fond suit le thème de l'administration, sauf si l'espace en a choisi un
watch(theme, (t) => {
  const avant = fondActuel
  const style = fond(t)
  if (carte && fondActuel !== avant) carte.setStyle(style)
})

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
function retirerFichier() { fichier.value = null; entites.value = [] }
</script>

<template>
  <div @keydown="touche">
    <ChoixSegments v-model="mode" :options="modes" etiquette="Façon de donner l'emplacement" class="cw-loc-toggle" />

    <div v-show="mode === 'file'" id="cw-loc-file" class="mt-4">
      <div v-if="fichier" id="cw-geojson-result" class="flex items-center gap-3 rounded-2xl bg-muted/50 py-2 pr-2 pl-2.5">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg]:size-4"><Icone :icone="FileUploadIcon" /></span>
        <div class="min-w-0 flex-1">
          <p id="cw-geojson-name" class="truncate text-sm font-medium">{{ fichier.nom }}</p>
          <p id="cw-geojson-meta" class="text-[0.8rem] text-muted-foreground">{{ resume }}, visible sur la carte ci-dessous</p>
        </div>
        <Button id="cw-geojson-remove" variant="ghost" size="icon-sm" aria-label="Retirer le fichier et son tracé" title="Retirer le fichier" @click="retirerFichier">
          <Icone :icone="Cancel01Icon" />
        </Button>
      </div>
      <ZoneDepot
        v-else
        id="cw-geojson-drop"
        :icone="FileUploadIcon"
        titre="Déposez un fichier GeoJSON, ou cliquez pour le choisir"
        texte="Fichier .geojson ou .json, coordonnées en degrés (WGS 84). Il remplace le tracé actuel."
        @choisir="entreeFichier?.click()"
        @deposer="lireFichier"
      />
      <input id="cw-geojson-file" ref="entreeFichier" type="file" accept=".geojson,.json,application/geo+json,application/json" class="hidden" @change="lireFichier($event.target.files?.[0]); $event.target.value = ''">
    </div>

    <div id="cw-loc-draw" class="mt-4">
      <div :class="['relative h-[360px] overflow-hidden rounded-3xl ring-1 sm:h-[420px]', invalide ? 'ring-2 ring-destructive' : 'ring-foreground/5 dark:ring-foreground/10']">
        <div id="cw-map" ref="conteneur" class="size-full bg-muted" />
        <p v-if="mode === 'draw' && !outil && !entites.length" class="pointer-events-none absolute top-4 left-1/2 z-[1] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-background/95 px-3.5 py-1.5 text-sm font-medium shadow-md ring-1 ring-foreground/5 [&_svg]:size-4 [&_svg]:shrink-0">
          <Icone :icone="CursorPointer01Icon" /> Choisissez Point, Ligne ou Zone sous la carte
        </p>
      </div>

      <!-- Barre de dessin -->
      <div v-if="mode === 'draw'" id="cw-draw-toolbar" class="mt-3 flex min-h-10 flex-wrap items-center gap-2">
        <template v-if="!outil">
          <div class="flex gap-1.5" role="group" aria-label="Outils de dessin">
            <Button v-for="(o, cle) in OUTILS" :key="cle" variant="outline" class="cw-dtb__tool" :data-tool="cle" @click="choisir(cle)">
              <Icone :icone="o.icone" /> {{ o.libelle }}
            </Button>
          </div>
          <div v-if="entites.length" class="ml-auto flex items-center gap-1">
            <p class="mr-1 text-sm text-muted-foreground">{{ resume }}</p>
            <Button id="cw-draw-undo-feat" variant="ghost" size="icon-sm" aria-label="Retirer le dernier élément dessiné" title="Retirer le dernier élément" @click="retirerDernier">
              <Icone :icone="Undo02Icon" />
            </Button>
            <Button id="cw-draw-clear-all" variant="ghost" size="icon-sm" class="hover:bg-destructive/10 hover:text-destructive" aria-label="Effacer tout le tracé" title="Tout effacer" @click="toutEffacer">
              <Icone :icone="Delete02Icon" />
            </Button>
          </div>
        </template>
        <template v-else>
          <Button id="cw-draw-cancel-tool" variant="ghost" size="icon-sm" aria-label="Abandonner ce dessin" title="Abandonner (Échap)" @click="abandonner">
            <Icone :icone="ArrowLeft01Icon" />
          </Button>
          <p class="flex-1 text-sm text-muted-foreground" aria-live="polite">
            <strong class="font-semibold text-foreground">{{ OUTILS[outil].libelle }}.</strong> {{ consigne }}
          </p>
          <Button v-if="points.length" id="cw-draw-undo-pt" variant="ghost" size="sm" @click="retirerPoint">
            <Icone :icone="Undo02Icon" /> Retirer le dernier point
          </Button>
          <Button v-if="peutTerminer" id="cw-draw-finish-btn" size="sm" @click="terminer">
            <Icone :icone="Tick02Icon" /> Terminer
          </Button>
        </template>
      </div>
    </div>
  </div>
</template>
