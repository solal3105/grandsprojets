<script setup>
import { ref, watch } from 'vue'
import { cn } from '@/lib/utils.js'
import { useCarteEspace } from '@/lib/carte-espace.js'
import { faireEntrer } from '@/lib/carte/animer.js'
import { sansAnimation } from '@/lib/carte/nouvelle.js'
import { SOUS_LES_NOMS, poserCouche, poserSource } from '@/lib/carte/outils.js'
import { emprise } from '@/lib/geo.js'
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

const conteneur = ref(null)
const { carte, indisponible, theme } = useCarteEspace(conteneur, {
  reglages: () => ({ navigation: 'top-right', cooperativeGestures: true, dragRotate: false, pitchWithRotate: false }),
  surTheme: (m, t) => { if (m.getLayer(POINTS)) m.setPaintProperty(POINTS, 'circle-stroke-color', bord(t)) },
})

const SOURCE = 'op-chantiers'
const ZONES = 'op-chantiers-zones'
const LIGNES = 'op-chantiers-lignes'
const POINTS = 'op-chantiers-points'
const COUCHES = [POINTS, LIGNES, ZONES]
const bord = (t) => (t === 'dark' ? '#0a0a0a' : '#ffffff')
const COULEUR = ['match', ['get', '_etat'], ...ETATS.flatMap((e) => [e.valeur, e.trait]), ETATS[0].trait]
const etat = (nom) => ['boolean', ['feature-state', nom], false]
const selon = (choisi, survole, sinon) => ['case', etat('choisi'), choisi, etat('survol'), survole, sinon]
const TERMINE = ['==', ['get', '_etat'], 'termine']

function poserCouches(m) {
  poserSource(m, SOURCE, props.collection, { promoteId: '_id' })
  poserCouche(m, { id: ZONES, type: 'fill', source: SOURCE, metadata: SOUS_LES_NOMS, filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': COULEUR, 'fill-opacity': selon(0.35, 0.3, 0.16) } })
  poserCouche(m, {
    id: LIGNES, type: 'line', source: SOURCE,
    filter: ['in', ['geometry-type'], ['literal', ['LineString', 'Polygon']]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': COULEUR, 'line-width': selon(7, 6, 4), 'line-opacity': ['case', TERMINE, 0.6, 0.95] },
  })
  poserCouche(m, {
    id: POINTS, type: 'circle', source: SOURCE, filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-color': COULEUR,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, selon(8, 7, 4.5), 15, selon(11, 10, 7)],
      'circle-opacity': ['case', TERMINE, 0.6, 1],
      'circle-stroke-width': selon(3, 2.5, 1.5),
      'circle-stroke-color': bord(theme.value),
    },
  })
  if (!sansAnimation()) faireEntrer(m, COUCHES)
  appliquer('survol', null, props.survol)
  appliquer('choisi', null, props.choisi)
}

function cadrer(entites, options = {}) {
  const e = emprise(entites)
  if (carte.value && e) carte.value.fitBounds(e, { padding: 56, maxZoom: 16, duration: sansAnimation() ? 0 : 600, ...options })
}

function appliquer(nom, avant, apres) {
  const m = carte.value
  if (!m?.getSource(SOURCE)) return
  if (avant) m.setFeatureState({ source: SOURCE, id: avant }, { [nom]: false })
  if (apres) m.setFeatureState({ source: SOURCE, id: apres }, { [nom]: true })
}

watch(carte, (m) => {
  if (!m) return
  poserCouches(m)
  cadrer(props.collection.features, { duration: 0 })
  for (const couche of COUCHES) {
    m.on('mousemove', couche, (e) => { m.getCanvas().style.cursor = 'pointer'; emit('survoler', String(e.features[0].properties._id)) })
    m.on('mouseleave', couche, () => { m.getCanvas().style.cursor = ''; emit('survoler', null) })
  }
  // Un clic choisit le chantier le plus haut sous le pointeur ; à côté, il retire le choix
  m.on('click', (e) => {
    const touches = m.queryRenderedFeatures(e.point, { layers: COUCHES.filter((c) => m.getLayer(c)) })
    emit('choisir', touches.length ? String(touches[0].properties._id) : null)
  })
})

watch(() => props.collection, (geo) => {
  const source = carte.value?.getSource(SOURCE)
  if (!source) return
  source.setData(geo)
  appliquer('choisi', null, props.choisi)
  if (!props.choisi) cadrer(geo.features)
})
watch(() => props.survol, (apres, avant) => appliquer('survol', avant, apres))
watch(() => props.choisi, (apres, avant) => {
  appliquer('choisi', avant, apres)
  // La fiche posée en bas de la carte en couvre la moitié au plus : le chantier se cadre au-dessus
  const bas = Math.min(240, Math.round((carte.value?.getContainer().clientHeight || 0) * 0.5))
  if (apres) cadrer(props.collection.features.filter((f) => f.properties._id === apres), { maxZoom: 15, padding: { top: 56, bottom: bas, left: 40, right: 40 } })
})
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
