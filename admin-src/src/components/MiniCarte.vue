<script setup>
import { ref, watch } from 'vue'
import { cn } from '@/lib/utils.js'
import { useCarteEspace } from '@/lib/carte-espace.js'
import { dessinerLigne } from '@/lib/carte/animer.js'
import { sansAnimation } from '@/lib/carte/fond-pose.js'
import { SOUS_LES_NOMS, pointilles, poserCouche, poserSource, relief } from '@/lib/carte/outils.js'
import { decalagePicto, nomPicto } from '@/lib/carte/pictos.js'
import { emprise } from '@/lib/geo.js'

/* Une carte d'aperçu (le tracé d'un projet, le point d'un signalement), sur
 * le fond de l'espace et dessinée comme la carte publique : le tracé au style
 * de sa catégorie (couleur, épaisseur, pointillés, remplissage), qui se
 * dessine de bout en bout quand la carte paraît ; un point en goutte à
 * l'icône de sa catégorie (`icone`), sinon en pastille. Vue de biais sur les
 * bâtiments en relief, ou de dessus (`aplat`). Elle se pose dès que `geojson`
 * est connu, cadrée sur lui ou sur `centre` et `zoom`. Sans WebGL, elle
 * s'efface et la page reste utilisable. Elle se déplace et se zoome : c'est
 * un groupe nommé par `etiquette`, pas une image, dont les commandes se lisent. */
const props = defineProps({
  geojson: { type: Object, default: null },
  styles: { type: Object, default: null },
  couleur: { type: String, default: '#0B0B0C' },
  icone: { type: String, default: null },
  centre: { type: Array, default: null },
  zoom: { type: Number, default: null },
  aplat: { type: Boolean, default: false },
  etiquette: { type: String, default: 'Carte d\'aperçu' },
  class: { type: null, default: undefined },
})

const conteneur = ref(null)
const { carte, indisponible } = useCarteEspace(conteneur, {
  prete: () => !!props.geojson,
  reglages: (vue) => ({
    center: props.centre || vue.centre,
    zoom: props.zoom || vue.zoom,
    ...(props.aplat ? { dragRotate: false, pitchWithRotate: false } : { pitch: 52, bearing: -17, boussole: true }),
    cooperativeGestures: true,
  }),
  surTheme: (m) => { if (!props.aplat) relief(m, true) },
})

const TRACE = 'op-apercu-trace'
const LIGNE = 'op-apercu-ligne'
let arreter = () => {}

const entites = (geo) => (geo.type === 'FeatureCollection' ? geo.features : [geo.type === 'Feature' ? geo : { type: 'Feature', geometry: geo, properties: {} }])
  .filter((f) => f?.geometry)
// Le contour d'une zone se dessine comme une ligne
const lignes = (liste) => liste.filter((f) => !/Point/.test(f.geometry.type))
  .map((f) => (f.geometry.type === 'Polygon' ? { ...f, geometry: { type: 'LineString', coordinates: f.geometry.coordinates[0] } } : f))

function poser(m) {
  const s = props.styles || {}
  const couleur = props.couleur
  const liste = entites(props.geojson)
  const dash = pointilles(s.dashArray)
  const epaisseur = Number(s.weight) || 3
  const opacite = s.opacity !== undefined && Number.isFinite(Number(s.opacity)) ? Number(s.opacity) : 0.9
  poserSource(m, 'op-apercu', { type: 'FeatureCollection', features: liste })
  poserSource(m, TRACE, { type: 'FeatureCollection', features: lignes(liste) }, { lineMetrics: true })
  if (!props.aplat) relief(m, true)
  poserCouche(m, {
    id: 'op-apercu-zone', type: 'fill', source: 'op-apercu', metadata: SOUS_LES_NOMS,
    filter: ['==', ['geometry-type'], 'Polygon'],
    paint: { 'fill-color': (s.fill && s.fillColor) || couleur, 'fill-opacity': s.fill ? Number(s.fillOpacity) || 0.3 : 0.15 },
  })
  poserCouche(m, {
    id: LIGNE, type: 'line', source: TRACE,
    layout: { 'line-cap': dash ? 'butt' : 'round', 'line-join': 'round' },
    paint: {
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, epaisseur * 0.8, 15, epaisseur * 1.4, 18, epaisseur * 2.2],
      'line-opacity': opacite,
      // Un tracé en pointillés paraît d'un coup : la carte ne dessine pas de pointillés en dégradé
      ...(dash ? { 'line-color': couleur, 'line-dasharray': dash } : { 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)'] }),
    },
  })
  if (props.icone) {
    poserCouche(m, {
      id: 'op-apercu-repere', type: 'symbol', source: 'op-apercu', filter: ['==', ['geometry-type'], 'Point'],
      layout: { 'icon-image': nomPicto(couleur, props.icone, true), 'icon-anchor': 'bottom', 'icon-offset': decalagePicto(true), 'icon-allow-overlap': true },
    })
  } else {
    poserCouche(m, {
      id: 'op-apercu-point', type: 'circle', source: 'op-apercu', filter: ['==', ['geometry-type'], 'Point'],
      paint: { 'circle-color': couleur, 'circle-radius': 8, 'circle-opacity': opacite, 'circle-stroke-width': 2.5, 'circle-stroke-color': '#ffffff' },
    })
  }
  // Cadrée sur le tracé, sans perdre son inclinaison
  const boite = !props.centre && emprise(liste)
  if (boite) m.fitBounds(boite, { padding: 48, maxZoom: 16.5, duration: 0, bearing: m.getBearing(), pitch: m.getPitch() })
  if (dash) return
  // Le tracé se dessine quand la carte paraît à l'écran
  const observateur = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    observateur.disconnect()
    arreter = dessinerLigne(m, LIGNE, couleur, { duree: 1600, sansAnimation: sansAnimation() })
  }, { threshold: 0.4 })
  observateur.observe(conteneur.value)
  arreter = () => observateur.disconnect()
}

watch(carte, (m, _, nettoyer) => {
  if (!m) return
  poser(m)
  nettoyer(() => arreter())
})
</script>

<template>
  <div v-if="!indisponible" ref="conteneur" role="group" :aria-label="etiquette" :class="cn('bg-muted', props.class)" />
</template>
