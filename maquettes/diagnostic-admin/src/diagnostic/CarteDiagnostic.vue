<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Add01Icon, Cancel01Icon, FullScreenIcon, MinusSignIcon, Target02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { COMPOSITIONS, COULEURS, ENCRE, GRAVITE, VIOLET } from './presentation.js'
import { fondDeCarte } from './fondDeCarte.js'
import LegendeCarte from './LegendeCarte.vue'
import FicheObjet from './FicheObjet.vue'

/* La carte de l'écran : le territoire à l'accueil, puis la réponse ouverte
 * (sa zone, ses couches au premier plan, ses renvois numérotés). Elle suit la
 * réponse que la personne lit dans la conversation. */
const props = defineProps({
  sombre: { type: Boolean, default: false },
  communes: { type: Array, default: () => [] },
  reponse: { type: Object, default: null }, // { id, titre, zones, couches, renvois }
  surbrillance: { type: Number, default: null }, // numéro du renvoi survolé dans le texte
  focus: { type: Object, default: null }, // { numero } : le renvoi cliqué, la carte s'y rend
  compacte: { type: Boolean, default: false },
})
const emit = defineEmits(['agrandir'])

const conteneur = ref(null)
const carte = shallowRef(null)
const prete = ref(false)
const selection = ref(null)
const masquees = ref(new Set())

const composition = computed(() => (props.reponse ? COMPOSITIONS[props.reponse.id] : null))

// Distance en mètres d'un point au tracé de la réponse (projection locale,
// exacte à quelques mètres près à l'échelle d'une ville).
const trace = computed(() => {
  const z = props.reponse?.zones.find((x) => x.id === composition.value?.cadre && /LineString/.test(x.geojson.type))
  if (!z) return []
  return z.geojson.type === 'LineString' ? [z.geojson.coordinates] : z.geojson.coordinates
})
function distanceAuTrace(pt) {
  if (!pt || !trace.value.length) return Infinity
  const kx = 111320 * Math.cos((pt[1] * Math.PI) / 180), ky = 110540
  let min = Infinity
  for (const ligne of trace.value) {
    for (let i = 1; i < ligne.length; i++) {
      const ax = (ligne[i - 1][0] - pt[0]) * kx, ay = (ligne[i - 1][1] - pt[1]) * ky
      const bx = (ligne[i][0] - pt[0]) * kx, by = (ligne[i][1] - pt[1]) * ky
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy
      const t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0
      min = Math.min(min, Math.hypot(ax + t * dx, ay + t * dy))
    }
  }
  return min
}

/** Les couches au premier plan de la réponse ouverte, avec leurs objets. */
const premierPlan = computed(() => {
  if (!props.reponse || !composition.value) return []
  return composition.value.premierPlan.map((p, i) => {
    const memes = props.reponse.couches.filter((c) => c.layer === p.couche)
    const source = p.index !== undefined ? memes[p.index] : memes.find((c) => !c.context) || memes[0]
    let objets = source?.features || []
    if (p.filtre) objets = objets.filter((f) => p.filtre(f.properties))
    if (p.rayon) objets = objets.filter((f) => distanceAuTrace(f.geometry?.coordinates) <= p.rayon)
    return { ...p, id: `pp-${i}`, objets, total: objets.length }
  }).filter((p) => p.objets.length)
})

const teinte = (c) => (c === ENCRE ? (props.sombre ? '#f1f5f9' : '#0f172a') : c)

const legende = computed(() => premierPlan.value.map((p) => ({
  id: p.id,
  libelle: p.legende,
  total: p.total,
  couleur: p.par === 'gravite' ? null : teinte(p.couleur || COULEURS[p.couche]),
  forme: p.forme,
  gravites: p.par === 'gravite' ? Object.entries(GRAVITE).filter(([g]) => p.objets.some((f) => f.properties.gravite === g)) : null,
  masquee: masquees.value.has(p.id),
})))

function basculer(id) {
  const s = new Set(masquees.value)
  s.has(id) ? s.delete(id) : s.add(id)
  masquees.value = s
  carte.value?.getStyle()?.layers.filter((l) => l.id.startsWith(id)).forEach((l) => carte.value.setLayoutProperty(l.id, 'visibility', s.has(id) ? 'none' : 'visible'))
}

// ── Géométrie ────────────────────────────────────────────────────────────────
function emprise(geometries) {
  const b = new maplibregl.LngLatBounds()
  const visite = (c) => (typeof c[0] === 'number' ? b.extend(c) : c.forEach(visite))
  geometries.filter(Boolean).forEach((g) => visite(g.coordinates))
  return b
}
const collection = (features) => ({ type: 'FeatureCollection', features })
// Une zone dont l'emprise tombe loin de toute commune française est écartée
// plutôt que de faire partir la carte au large du golfe de Guinée.
const plausible = (z) => { const b = emprise([z.geojson]); return !b.isEmpty() && Math.abs(b.getSouth()) > 1 }

// ── Couches ──────────────────────────────────────────────────────────────────
function vider() {
  const m = carte.value
  viderRenvois()
  if (!m?.getStyle()) return
  for (const l of [...m.getStyle().layers].reverse()) if (l.id.startsWith('dg-') || l.id.startsWith('pp-')) m.removeLayer(l.id)
  for (const s of Object.keys(m.getStyle().sources)) if (s.startsWith('dg-') || s.startsWith('pp-')) m.removeSource(s)
}

// Renvois de la réponse : la pastille du numéro cité dans le texte. Ils
// arrivent avec le texte, sans redessiner le reste de la carte.
let renvoisPoses = []
const ficheDuRenvoi = (rv) => ({ couche: rv.layer, proprietes: { text: rv.text, ...rv.props } })
function viderRenvois() {
  renvoisPoses.forEach((x) => x.remove())
  renvoisPoses = []
}
function dessinerRenvois() {
  viderRenvois()
  if (!prete.value || !props.reponse) return
  // Deux renvois au même endroit (une école et sa traversée) se posent côte à côte.
  const poses = []
  for (const rv of props.reponse.renvois.filter((x) => x.lon && x.lat)) {
    const voisins = poses.filter((p) => Math.abs(p[0] - rv.lon) < 0.00025 && Math.abs(p[1] - rv.lat) < 0.00018).length
    poses.push([rv.lon, rv.lat])
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'renvoi-carte'
    el.textContent = rv.numero
    el.title = String(rv.text || '').split(' · ')[0]
    el.dataset.numero = rv.numero
    el.classList.toggle('est-survole', props.surbrillance === rv.numero)
    el.addEventListener('click', () => { selection.value = ficheDuRenvoi(rv) })
    renvoisPoses.push(new maplibregl.Marker({ element: el, offset: [voisins * 22, 0] }).setLngLat([rv.lon, rv.lat]).addTo(carte.value))
  }
}
watch(() => props.reponse?.renvois.length, dessinerRenvois)

function dessinerAccueil() {
  const m = carte.value
  if (!props.communes.length) return
  const features = props.communes.map((c) => ({ type: 'Feature', properties: { nom: c.nom }, geometry: { type: 'Polygon', coordinates: c.rings } }))
  m.addSource('dg-communes', { type: 'geojson', data: collection(features) })
  m.addLayer({ id: 'dg-communes-fond', type: 'fill', source: 'dg-communes', paint: { 'fill-color': VIOLET, 'fill-opacity': props.sombre ? 0.1 : 0.05 } })
  m.addLayer({ id: 'dg-communes-trait', type: 'line', source: 'dg-communes', paint: { 'line-color': VIOLET, 'line-opacity': 0.55, 'line-width': 0.8 } })
  m.fitBounds(emprise(features.map((f) => f.geometry)), { padding: 40, duration: 0 })
}

function dessinerReponse() {
  const m = carte.value
  const r = props.reponse
  const c = composition.value
  if (!c) return
  // Pendant la recherche, chaque zone apparaît dès que le moteur la trace.
  const zones = (r.enCours ? r.zones : r.zones.filter((z) => c.zones.includes(z.id))).filter(plausible)
  // La carte se cadre sur le premier lieu trouvé, puis sur la réponse : les
  // zones de contexte (une commune entière) ne la font pas sauter.
  const principales = new Set(r.enCours ? [zones.at(-1)?.id] : c.principales)
  const cadre = r.enCours ? zones[0] : zones.find((z) => z.id === c.cadre)

  // Rues citées, en fond
  const nommees = r.couches.find((x) => x.layer === 'named')
  if (nommees) {
    m.addSource('dg-rues', { type: 'geojson', data: collection(nommees.features) })
    m.addLayer({ id: 'dg-rues', type: 'line', source: 'dg-rues', paint: { 'line-color': props.sombre ? '#e5e5e5' : '#262626', 'line-opacity': 0.22, 'line-width': 5 }, layout: { 'line-cap': 'round' } })
  }

  // Zones : la zone d'étude en violet, les autres en pointillé
  const surfaces = zones.filter((z) => /Polygon/.test(z.geojson.type))
  if (surfaces.length) {
    m.addSource('dg-zones', { type: 'geojson', data: collection(surfaces.map((z) => ({ type: 'Feature', properties: { principale: principales.has(z.id) }, geometry: z.geojson }))) })
    m.addLayer({ id: 'dg-zones-fond', type: 'fill', source: 'dg-zones', paint: { 'fill-color': VIOLET, 'fill-opacity': ['case', ['get', 'principale'], 0.1, 0.03] } })
    m.addLayer({ id: 'dg-zones-trait', type: 'line', source: 'dg-zones', paint: { 'line-color': VIOLET, 'line-width': ['case', ['get', 'principale'], 2, 1.2], 'line-opacity': 0.9, 'line-dasharray': ['case', ['get', 'principale'], ['literal', [1, 0]], ['literal', [2, 2]]] } })
  }
  // Trajet : un trait violet sur un liseré clair
  const trajets = zones.filter((z) => /LineString/.test(z.geojson.type))
  if (trajets.length) {
    m.addSource('dg-trajet', { type: 'geojson', data: collection(trajets.map((z) => ({ type: 'Feature', properties: {}, geometry: z.geojson }))) })
    m.addLayer({ id: 'dg-trajet-liseré', type: 'line', source: 'dg-trajet', paint: { 'line-color': props.sombre ? '#0a0a0a' : '#ffffff', 'line-width': 9 }, layout: { 'line-cap': 'round', 'line-join': 'round' } })
    m.addLayer({ id: 'dg-trajet', type: 'line', source: 'dg-trajet', paint: { 'line-color': VIOLET, 'line-width': 4.5 }, layout: { 'line-cap': 'round', 'line-join': 'round' } })
  }

  // Couches au premier plan
  for (const p of [...premierPlan.value].reverse()) {
    const points = p.objets.filter((f) => f.geometry?.type === 'Point')
    m.addSource(p.id, { type: 'geojson', data: collection(points) })
    const couleur = p.par === 'gravite'
      ? ['match', ['get', 'gravite'], ...Object.entries(GRAVITE).flat(), '#a3a3a3']
      : teinte(p.couleur || COULEURS[p.couche] || '#525252')
    const rayon = p.petit ? 3.2 : p.taille ? ['interpolate', ['linear'], ['to-number', ['get', p.taille], 2], 2, 4, 30, 9] : p.forme === 'carre' ? 4.2 : 5.5
    m.addLayer({
      id: p.id, type: 'circle', source: p.id,
      layout: { visibility: masquees.value.has(p.id) ? 'none' : 'visible' },
      paint: {
        'circle-color': couleur, 'circle-radius': rayon,
        'circle-stroke-color': props.sombre ? '#0a0a0a' : '#ffffff', 'circle-stroke-width': p.petit ? 0.8 : 1.6,
        'circle-opacity': p.petit ? 0.75 : 1,
      },
    })
    m.on('click', p.id, (e) => { selection.value = { couche: p.legende, proprietes: e.features[0].properties } })
    m.on('mouseenter', p.id, () => { m.getCanvas().style.cursor = 'pointer' })
    m.on('mouseleave', p.id, () => { m.getCanvas().style.cursor = '' })
  }
  const geos = cadre ? [cadre.geojson] : zones.map((z) => z.geojson)
  if (geos.length) m.fitBounds(emprise(geos), { padding: props.compacte ? 28 : { top: 80, bottom: 120, left: 60, right: 60 }, duration: 900, maxZoom: 16.2 })
}

function redessiner() {
  if (!prete.value) return
  vider()
  selection.value = null
  if (props.reponse) { dessinerReponse(); dessinerRenvois() }
  else dessinerAccueil()
}

watch(() => props.surbrillance, (n) => {
  renvoisPoses.forEach((mk) => mk.getElement().classList.toggle('est-survole', n !== null && mk.getElement().dataset.numero === String(n)))
})
watch(() => props.focus, (f) => {
  const rv = f && props.reponse?.renvois.find((x) => x.numero === f.numero)
  if (!rv?.lon) return
  carte.value?.easeTo({ center: [rv.lon, rv.lat], duration: 700, zoom: Math.max(carte.value.getZoom(), 16) })
  selection.value = ficheDuRenvoi(rv)
})
watch(() => [props.reponse?.id, props.reponse?.enCours, props.reponse?.zones.length, props.reponse?.couches.length], redessiner)

async function appliquerFond() {
  const style = await fondDeCarte(props.sombre)
  prete.value = false
  carte.value.setStyle(style, { diff: false })
  carte.value.once('style.load', () => { prete.value = true; redessiner() })
}
watch(() => props.sombre, appliquerFond)

onMounted(async () => {
  const style = await fondDeCarte(props.sombre)
  carte.value = new maplibregl.Map({
    container: conteneur.value, style, center: [5.7155, 45.1842], zoom: 11,
    attributionControl: false, fadeDuration: 0, cooperativeGestures: props.compacte,
  })
  carte.value.addControl(new maplibregl.AttributionControl({ compact: false, customAttribution: '© IGN Plan IGN · OpenStreetMap' }), 'bottom-right')
  carte.value.on('load', () => { prete.value = true; redessiner() })
  carte.value.on('error', (e) => console.error('carte', e.error?.message || e))
  conteneur.value._carte = carte.value // pour les essais pilotés
  new ResizeObserver(() => carte.value?.resize()).observe(conteneur.value)
})
onBeforeUnmount(() => carte.value?.remove())

const zoomer = (d) => carte.value?.easeTo({ zoom: carte.value.getZoom() + d, duration: 250 })
</script>

<template>
  <div class="absolute inset-0 overflow-hidden bg-muted">
    <!-- MapLibre impose position: relative à son conteneur : la taille vient donc du parent -->
    <div ref="conteneur" class="size-full" />

    <div v-if="!compacte" class="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
      <div class="pointer-events-auto min-w-0">
        <slot name="titre" />
      </div>
      <div class="pointer-events-auto flex flex-col gap-1.5 rounded-full bg-background/80 p-1 shadow-md ring-1 ring-foreground/5 backdrop-blur-xl">
        <Tooltip>
          <TooltipTrigger as-child><Button size="icon-sm" variant="ghost" aria-label="Zoomer" @click="zoomer(1)"><HugeiconsIcon :icon="Add01Icon" /></Button></TooltipTrigger>
          <TooltipContent side="left">Zoomer</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child><Button size="icon-sm" variant="ghost" aria-label="Dézoomer" @click="zoomer(-1)"><HugeiconsIcon :icon="MinusSignIcon" /></Button></TooltipTrigger>
          <TooltipContent side="left">Dézoomer</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child><Button size="icon-sm" variant="ghost" aria-label="Recadrer sur la réponse" @click="redessiner"><HugeiconsIcon :icon="Target02Icon" /></Button></TooltipTrigger>
          <TooltipContent side="left">Recadrer sur la réponse</TooltipContent>
        </Tooltip>
      </div>
    </div>

    <Button v-if="compacte" size="icon-sm" variant="secondary" class="absolute top-2 right-2 shadow-md" aria-label="Agrandir la carte" @click="emit('agrandir')">
      <HugeiconsIcon :icon="FullScreenIcon" />
    </Button>

    <div v-if="$slots.bas && !compacte" class="absolute bottom-8 left-3 max-w-[calc(100%-1.5rem)]"><slot name="bas" /></div>

    <LegendeCarte v-if="legende.length && !compacte" :lignes="legende" class="absolute bottom-8 left-3" @basculer="basculer" />

    <Transition enter-from-class="opacity-0 translate-y-2" leave-to-class="opacity-0 translate-y-2" enter-active-class="transition duration-300 ease-out" leave-active-class="transition duration-150">
      <FicheObjet v-if="selection && !compacte" :objet="selection" class="absolute right-3 bottom-8 w-80" @fermer="selection = null" />
    </Transition>
  </div>
</template>

<style>
.renvoi-carte {
  display: grid; place-items: center; width: 20px; height: 20px; border-radius: 999px; background: white; color: #171717;
  font: 600 11px/1 'Geist Variable', sans-serif; font-variant-numeric: tabular-nums; cursor: pointer;
  box-shadow: 0 0 0 1.5px #171717, 0 3px 8px rgb(0 0 0 / .2); transition: transform .2s cubic-bezier(.16,1,.3,1), box-shadow .2s;
}
.dark .renvoi-carte { background: #171717; color: white; box-shadow: 0 0 0 1.5px white; }
.renvoi-carte:hover, .renvoi-carte.est-survole { transform: scale(1.25); z-index: 5; }
.renvoi-carte.est-survole { background: #7546CC; color: white; box-shadow: 0 0 0 2px white, 0 3px 8px rgb(0 0 0 / .25); }
</style>
