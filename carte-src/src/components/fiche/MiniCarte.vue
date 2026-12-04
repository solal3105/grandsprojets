<script setup>
import maplibregl from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@/composables/theme.js'
import { dessinerLigne } from '@admin/carte/animer.js'
import { choisirFond, styleDuFond } from '@admin/carte/fonds.js'
import { garderNosCouches, poserCouche, poserSource } from '@admin/carte/outils.js'
import { emprise } from '@admin/geo.js'

/* La carte d'une fiche : le tracé du projet seul, qui se dessine quand la
 * carte arrive à l'écran. On peut zoomer, pas s'y perdre : un lien mène à la
 * carte complète. */
const props = defineProps({
  espace: { type: Object, required: true },
  entites: { type: Array, required: true },
  couleur: { type: String, required: true },
})

const conteneur = ref()
const { theme } = useTheme()
const sansAnimation = useSansAnimation()
let map = null
let arreter = () => {}

const lignes = () => props.entites.filter((f) => !/Point/.test(f.geometry.type))
  .map((f) => (f.geometry.type === 'Polygon' ? { ...f, geometry: { type: 'LineString', coordinates: f.geometry.coordinates[0] } } : f))

function poser() {
  poserSource(map, 'op-fiche-trace', { type: 'FeatureCollection', features: lignes() }, { lineMetrics: true })
  poserSource(map, 'op-fiche-entites', { type: 'FeatureCollection', features: props.entites })
  poserCouche(map, {
    id: 'op-fiche-zone', type: 'fill', source: 'op-fiche-entites', filter: ['==', ['geometry-type'], 'Polygon'],
    paint: { 'fill-color': props.couleur, 'fill-opacity': 0.16 },
  })
  poserCouche(map, {
    id: 'op-fiche-point', type: 'circle', source: 'op-fiche-entites', filter: ['==', ['geometry-type'], 'Point'],
    paint: { 'circle-color': props.couleur, 'circle-radius': 7, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 },
  })
  poserCouche(map, {
    id: 'op-fiche-ligne', type: 'line', source: 'op-fiche-trace',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 16, 7], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)'] },
  })
}

onMounted(async () => {
  const boite = emprise(props.entites)
  map = new maplibregl.Map({
    container: conteneur.value,
    style: await styleDuFond(choisirFond(props.espace, theme.value)),
    bounds: boite || undefined,
    center: boite ? undefined : props.espace.centre,
    zoom: boite ? undefined : props.espace.zoom,
    fitBoundsOptions: { padding: 40, maxZoom: 16 },
    attributionControl: { compact: true },
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    locale: {
      'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer',
      'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer',
      'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
    },
  })
  map.once('load', () => {
    // Le cadre a pu changer de taille pendant le chargement : le tracé se recadre
    map.resize()
    if (boite) map.fitBounds(boite, { padding: 40, maxZoom: 16, duration: 0 })
    // Dans une si petite carte, l'attribution reste repliée derrière son bouton
    conteneur.value.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')
    poser()
    const observateur = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      observateur.disconnect()
      arreter = dessinerLigne(map, 'op-fiche-ligne', props.couleur, { duree: 1800, sansAnimation: sansAnimation.value })
    }, { threshold: 0.4 })
    observateur.observe(conteneur.value)
  })
})

watch(theme, async (t) => {
  if (!map) return
  map.setStyle(await styleDuFond(choisirFond(props.espace, t)), { transformStyle: garderNosCouches })
})

onBeforeUnmount(() => {
  arreter()
  map?.remove()
})
</script>

<template>
  <div ref="conteneur" class="size-full" role="region" aria-label="Le tracé du projet sur la carte" />
</template>
