<script setup>
import maplibregl from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { pickBasemap } from '@admin/carte.js'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import { useTheme } from '@/composables/theme.js'
import { faireEntrer } from '@/lib/carte/animer.js'
import { GESTES_DANS_LA_PAGE, cadrer, garderNosCouches, poserCouche, poserSource, replierAttribution } from '@/lib/carte/outils.js'
import { styleDuFond } from '@/lib/carte/fond.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireFonds } from '@/lib/donnees/espace.js'

/* Les villes sur la carte de France : un point par ville, d'autant plus
 * grand qu'elle a de projets. La carte suit la liste : elle ne garde que les
 * villes montrées et se cadre sur elles. Survoler un point dit le nom de la
 * ville et allume sa ligne dans la liste, le cliquer ouvre sa page. */
const props = defineProps({
  villes: { type: Array, required: true }, // toutes : { slug, label, count, lat, lng }
  montrees: { type: Array, default: null }, // les slugs de la liste, ou toutes
  survolee: { type: String, default: null },
})
const emit = defineEmits(['survol', 'ouvrir'])

const SOURCE = 'op-villes'
const POINTS = 'op-villes-points'
const HALO = 'op-villes-halo'
// La France métropolitaine, Corse comprise
const FRANCE = [[-5.2, 41.3], [9.6, 51.1]]

const conteneur = ref()
const prete = ref(false)
const { theme } = useTheme()
const sansAnimation = useSansAnimation()
const telephone = useTelephone()
let carte = null
let survol = null

const styleVoulu = async () => styleDuFond(pickBasemap(await lireFonds(), { theme: theme.value }))
const situees = () => props.villes.filter((v) => v.lat != null && v.lng != null)
const donnees = () => ({
  type: 'FeatureCollection',
  features: situees().map((v) => ({
    type: 'Feature',
    id: v.slug,
    geometry: { type: 'Point', coordinates: [v.lng, v.lat] },
    properties: { slug: v.slug, label: v.label, count: v.count },
  })),
})

function poserVilles() {
  const encre = couleurDuTheme('--foreground')
  const fond = couleurDuTheme('--background')
  const allume = ['boolean', ['feature-state', 'survol'], false]
  // La taille suit la racine du nombre de projets : une métropole ne mange pas ses voisines
  const rayon = (facteur) => ['interpolate', ['linear'], ['zoom'],
    4, ['*', facteur, ['interpolate', ['linear'], ['sqrt', ['get', 'count']], 1, 3, 10, 8]],
    9, ['*', facteur, ['interpolate', ['linear'], ['sqrt', ['get', 'count']], 1, 6, 10, 15]]]
  poserSource(carte, SOURCE, donnees(), { promoteId: 'slug' })
  poserCouche(carte, {
    id: HALO, type: 'circle', source: SOURCE,
    paint: { 'circle-color': encre, 'circle-radius': rayon(2.4), 'circle-opacity': ['case', allume, 0.14, 0], 'circle-opacity-transition': { duration: 250 } },
  })
  poserCouche(carte, {
    id: POINTS, type: 'circle', source: SOURCE,
    paint: {
      'circle-color': encre,
      'circle-radius': rayon(['case', allume, 1.35, 1]),
      'circle-stroke-color': fond,
      'circle-stroke-width': 1.5,
      'circle-opacity': 0.86,
    },
  })
  return [POINTS, HALO]
}

function filtrer() {
  if (!carte?.getLayer(POINTS)) return
  const filtre = props.montrees ? ['in', ['get', 'slug'], ['literal', props.montrees]] : null
  carte.setFilter(POINTS, filtre)
  carte.setFilter(HALO, filtre)
}

function cadrerSurLaListe(duree) {
  if (!carte) return
  if (!props.montrees) {
    carte.fitBounds(FRANCE, { padding: telephone.value ? 16 : 48, duration: duree, essential: true })
    return
  }
  const gardes = donnees().features.filter((f) => props.montrees.includes(f.properties.slug))
  if (gardes.length) cadrer(carte, gardes, { maxZoom: 9, marge: telephone.value ? 28 : 80, duree })
}

function allumer(slug) {
  if (!carte?.getSource(SOURCE) || slug === survol) return
  if (survol) carte.setFeatureState({ source: SOURCE, id: survol }, { survol: false })
  survol = slug
  if (slug) carte.setFeatureState({ source: SOURCE, id: slug }, { survol: true })
}

const bulle = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: 'op-bulle', maxWidth: '260px' })
function montrerBulle(f) {
  if (!matchMedia('(hover: hover)').matches) return
  const el = document.createElement('div')
  const nom = document.createElement('strong')
  nom.textContent = f.properties.label
  const detail = document.createElement('span')
  detail.textContent = `${f.properties.count} ${f.properties.count > 1 ? 'projets' : 'projet'}`
  el.append(nom, detail)
  bulle.setLngLat(f.geometry.coordinates).setDOMContent(el).addTo(carte)
}

onMounted(async () => {
  try {
    carte = new maplibregl.Map({
      container: conteneur.value,
      style: await styleVoulu(),
      bounds: FRANCE,
      fitBoundsOptions: { padding: telephone.value ? 16 : 48 },
      // L'arrivée : la France vue un peu de biais, qui se pose à plat
      ...(sansAnimation.value ? {} : { pitch: 32, bearing: -10 }),
      attributionControl: { compact: true },
      fadeDuration: 0,
      ...(telephone.value ? GESTES_DANS_LA_PAGE : {}),
    })
    carte.on('load', () => {
      replierAttribution(carte)
      const ids = poserVilles()
      filtrer()
      prete.value = true
      if (!sansAnimation.value) {
        faireEntrer(carte, ids, { duree: 900, delai: 250 })
        carte.easeTo({ pitch: 0, bearing: 0, duration: 2200, easing: (t) => 1 - (1 - t) ** 4 })
      }
      if (props.montrees) cadrerSurLaListe(0)
    })
    carte.on('mousemove', POINTS, (e) => {
      const f = e.features?.[0]
      if (!f) return
      carte.getCanvas().style.cursor = 'pointer'
      allumer(f.properties.slug)
      montrerBulle(f)
      emit('survol', f.properties.slug)
    })
    carte.on('mouseleave', POINTS, () => {
      carte.getCanvas().style.cursor = ''
      allumer(null)
      bulle.remove()
      emit('survol', null)
    })
    carte.on('click', POINTS, (e) => {
      const slug = e.features?.[0]?.properties.slug
      if (slug) emit('ouvrir', slug)
    })
  } catch (e) {
    console.warn('[villes] la carte de France n\'a pas pu s\'ouvrir :', e)
  }
})

onBeforeUnmount(() => {
  bulle.remove()
  carte?.remove()
})

watch(theme, async () => {
  if (!carte) return
  carte.setStyle(await styleVoulu(), { transformStyle: garderNosCouches })
  // Le point prend l'encre du nouveau thème
  carte.once('style.load', () => {
    for (const id of [POINTS, HALO]) if (carte.getLayer(id)) carte.removeLayer(id)
    if (carte.getSource(SOURCE)) carte.removeSource(SOURCE)
    poserVilles()
    filtrer()
  })
})
watch(() => props.montrees, () => {
  filtrer()
  cadrerSurLaListe(sansAnimation.value ? 0 : 900)
})
watch(() => props.survolee, (slug) => allumer(slug))
</script>

<template>
  <div
    ref="conteneur"
    class="size-full transition-opacity duration-1000 ease-sortie"
    :class="prete ? 'opacity-100' : 'opacity-0'"
    role="region"
    aria-label="Carte des villes"
  />
</template>
