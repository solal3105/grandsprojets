<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MapsLocation01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { pickBasemap, styleForBasemap } from '@/lib/carte.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { useTheme } from '@/lib/theme.js'
import { cn } from '@/lib/utils.js'
import { couleurCategorieSignalement, libelleCategorie, libelleStatut } from './referentiel.js'

/* Les signalements sur le fond de carte de l'espace : un point à la couleur
 * de sa catégorie, des groupes chiffrés quand ils se serrent. Un clic sur un
 * point ouvre le signalement, un clic sur un groupe s'en approche. La ligne
 * survolée ou ouverte dans la liste grossit son point (`actif`). La carte se
 * recadre sur les points quand la sélection change. Sans WebGL, elle laisse
 * place à une phrase et la page reste utilisable. */
const props = defineProps({
  signalements: { type: Array, required: true },
  actif: { type: String, default: null },
  class: { type: null, default: undefined },
})
const emit = defineEmits(['ouvrir'])
const { api, store } = inject('contexte')
const referentiel = inject('referentiel')
const theme = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
const places = computed(() => props.signalements.filter((s) => s.lat != null && s.lng != null))
const sansLieu = computed(() => props.signalements.length - places.value.length)

let map = null
let popup = null
let fonds = []
let fondVille = null
let actifPose = null

const SOURCE = 'signalements'
// La bulle au survol d'un point, sur la surface des menus de l'administration
const BULLE = '[&_.maplibregl-popup-content]:rounded-2xl [&_.maplibregl-popup-content]:bg-popover [&_.maplibregl-popup-content]:px-3 [&_.maplibregl-popup-content]:py-2 [&_.maplibregl-popup-content]:font-sans [&_.maplibregl-popup-content]:shadow-lg [&_.maplibregl-popup-tip]:hidden'

/* Les catégories de la source, figées à sa création : chaque groupe compte
 * les siens par catégorie (clusterProperties), pour dessiner son anneau. */
let cles = []
const donnees = () => ({
  type: 'FeatureCollection',
  features: places.value.map((s) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [Number(s.lng), Number(s.lat)] },
    properties: { id: s.id, c: cles.indexOf(s.category_key), couleur: couleurCategorieSignalement(referentiel, s.category_key) },
  })),
})

function poserCouches() {
  if (!map || map.getSource(SOURCE)) return
  cles = referentiel.categories.map((c) => c.category_key)
  const parCategorie = Object.fromEntries(cles.map((_, i) => [`k${i}`, ['+', ['case', ['==', ['get', 'c'], i], 1, 0]]]))
  map.addSource(SOURCE, { type: 'geojson', data: donnees(), cluster: true, clusterRadius: 48, clusterMaxZoom: 15, clusterProperties: parCategorie, promoteId: 'id' })
  map.addLayer({
    id: 'sig-points', type: 'circle', source: SOURCE, filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': ['get', 'couleur'],
      'circle-radius': ['case', ['boolean', ['feature-state', 'actif'], false], 10, 6.5],
      'circle-stroke-width': ['case', ['boolean', ['feature-state', 'actif'], false], 3.5, 2],
      'circle-stroke-color': '#FFFFFF',
    },
  })
  actifPose = null
  marquer(props.actif)
}

/* Les groupes sont des pastilles posées sur la carte (Marker) : leur nombre
 * au centre, un anneau partagé entre les couleurs des catégories qu'ils
 * contiennent. Un clic s'approche jusqu'à les séparer. Elles se refont à
 * chaque image, seules celles qui apparaissent sont créées. */
const groupes = new Map()
let affiches = new Map()
function anneau(p) {
  const total = p.point_count
  let debut = 0
  const parts = cles.map((cle, i) => {
    const n = p[`k${i}`] || 0
    if (!n) return null
    const fin = debut + (n / total) * 360
    const part = `${couleurCategorieSignalement(referentiel, cle)} ${debut}deg ${fin}deg`
    debut = fin
    return part
  }).filter(Boolean)
  if (debut < 359.5) parts.push(`#9CA3AF ${debut}deg 360deg`)
  return `conic-gradient(${parts.join(', ')})`
}
function pastille(f) {
  const p = f.properties
  const taille = p.point_count < 10 ? 34 : p.point_count < 50 ? 40 : p.point_count < 200 ? 48 : 56
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'flex cursor-pointer items-center justify-center rounded-full p-[4px] shadow-md transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50'
  el.style.width = el.style.height = `${taille}px`
  el.style.background = anneau(p)
  el.setAttribute('aria-label', `${p.point_count} signalements ici. S'en approcher.`)
  const nombre = document.createElement('span')
  nombre.className = 'flex size-full items-center justify-center rounded-full bg-background text-xs font-semibold text-foreground tabular-nums'
  nombre.textContent = p.point_count_abbreviated
  el.append(nombre)
  el.addEventListener('click', async (e) => {
    e.stopPropagation()
    const zoom = await map.getSource(SOURCE).getClusterExpansionZoom(p.cluster_id)
    map.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.3 })
  })
  return new window.maplibregl.Marker({ element: el }).setLngLat(f.geometry.coordinates)
}
function poserGroupes() {
  if (!map?.getSource(SOURCE) || !map.isSourceLoaded(SOURCE)) return
  const vus = new Map()
  for (const f of map.querySourceFeatures(SOURCE)) {
    if (!f.properties.cluster) continue
    const id = f.properties.cluster_id
    if (vus.has(id)) continue
    let m = groupes.get(id)
    if (!m) { m = pastille(f); groupes.set(id, m) }
    vus.set(id, m)
    if (!affiches.has(id)) m.addTo(map)
  }
  for (const [id, m] of affiches) if (!vus.has(id)) m.remove()
  affiches = vus
}
function oublierGroupes() {
  for (const m of affiches.values()) m.remove()
  affiches = new Map()
  groupes.clear()
}

function cadrer(anime = true) {
  if (!map || !places.value.length) return
  const lngs = places.value.map((s) => Number(s.lng))
  const lats = places.value.map((s) => Number(s.lat))
  const bornes = [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]]
  map.fitBounds(bornes, { padding: 56, maxZoom: 15.5, duration: anime ? 700 : 0 })
}

function marquer(id) {
  if (!map?.getSource(SOURCE)) return
  if (actifPose) map.setFeatureState({ source: SOURCE, id: actifPose }, { actif: false })
  actifPose = id || null
  if (actifPose) map.setFeatureState({ source: SOURCE, id: actifPose }, { actif: true })
}

// Le texte de la bulle est fait de nœuds texte : un libellé saisi par l'espace n'y devient jamais du HTML
function bulle(s) {
  const racine = document.createElement('div')
  racine.className = 'flex max-w-64 flex-col gap-0.5 text-xs leading-snug text-muted-foreground'
  const titre = document.createElement('strong')
  titre.className = 'text-[0.8125rem] font-semibold text-popover-foreground'
  titre.textContent = libelleCategorie(referentiel, s.category_key)
  const detail = document.createElement('span')
  detail.textContent = `${s.reference} · ${libelleStatut(referentiel, s.statut_key)}`
  racine.append(titre, detail)
  if (s.adresse) {
    const lieu = document.createElement('span')
    lieu.textContent = s.adresse
    racine.append(lieu)
  }
  return racine
}

async function poser() {
  if (!window.maplibregl) { indisponible.value = true; return }
  try {
    const { marque, fonds: liste } = await donneesEspace(api, store.city)
    if (!conteneur.value) return
    fonds = liste; fondVille = marque?.default_basemap || null
    const vue = vueEspace(marque)
    map = new window.maplibregl.Map({
      container: conteneur.value,
      style: styleForBasemap(pickBasemap(fonds, { preferred: fondVille, theme: theme.value })),
      center: vue.centre,
      zoom: vue.zoom,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    })
    map.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    // Un style écrit dans la page peut être prêt avant qu'on l'écoute : les couches se posent aussi au chargement
    map.on('style.load', poserCouches)
    map.once('load', () => { poserCouches(); cadrer(false) })
    map.on('render', poserGroupes)
    map.on('click', 'sig-points', (e) => { const id = e.features?.[0]?.properties?.id; if (id) emit('ouvrir', id) })
    popup = new window.maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: BULLE })
    map.on('mouseenter', 'sig-points', (e) => {
      map.getCanvas().style.cursor = 'pointer'
      const s = props.signalements.find((x) => x.id === e.features?.[0]?.properties?.id)
      if (s) popup.setLngLat([Number(s.lng), Number(s.lat)]).setDOMContent(bulle(s)).addTo(map)
    })
    map.on('mouseleave', 'sig-points', () => { map.getCanvas().style.cursor = ''; popup.remove() })
  } catch (e) {
    console.warn('[administration] carte des signalements', e)
    indisponible.value = true
  }
}
// Montrée après coup (bascule liste / carte sur téléphone) ou redimensionnée : la carte reprend sa taille
const taille = new ResizeObserver(() => map?.resize())
onMounted(() => { poser(); if (conteneur.value) taille.observe(conteneur.value) })
onBeforeUnmount(() => { taille.disconnect(); popup?.remove(); map?.remove(); map = null })

// Une autre sélection : les points changent et la carte se recadre sur eux
watch(places, () => {
  const source = map?.getSource(SOURCE)
  if (!source) return
  oublierGroupes()
  source.setData(donnees())
  actifPose = null
  map.once('idle', () => marquer(props.actif))
  cadrer()
})
watch(() => props.actif, marquer)
// Le thème change le fond (sauf celui que l'espace impose) et les groupes : la carte se redessine
watch(theme, (t) => {
  if (!map || fondVille) return
  oublierGroupes()
  map.setStyle(styleForBasemap(pickBasemap(fonds, { theme: t })))
})
</script>

<template>
  <div :class="cn('relative overflow-hidden rounded-4xl bg-muted shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10', props.class)">
    <div v-if="!indisponible" ref="conteneur" class="size-full" role="region" aria-label="Carte des signalements" />
    <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center text-sm text-muted-foreground">
      <Icone :icone="MapsLocation01Icon" class="size-6" />
      La carte ne peut pas s'afficher sur cet appareil. La liste reste complète.
    </div>
    <p v-if="sansLieu > 0 && !indisponible" class="absolute bottom-3 left-3 rounded-full bg-background/85 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur">
      {{ sansLieu === 1 ? 'Un signalement n\'a pas de lieu et n\'est pas sur la carte.' : `${sansLieu} signalements n'ont pas de lieu et ne sont pas sur la carte.` }}
    </p>
  </div>
</template>

