<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import ApercuSurvol from '@/components/carte/ApercuSurvol.vue'
import { pickBasemap } from '@admin/carte/fonds.js'
import { GESTES_DANS_LA_PAGE, changerFond, retirerCouches } from '@admin/carte/fond-pose.js'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import { useTheme } from '@admin/theme.js'
import { faireEntrer } from '@admin/carte/animer.js'
import { cadrer, poserCouche, poserSource, replierAttribution } from '@admin/carte/outils.js'
import { chargerMoteur } from '@/lib/carte/moteur.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireFonds } from '@/lib/donnees/espace.js'
import { pluriel } from '@admin/nombres.js'

/* Les villes sur la carte de France : un point par ville, d'autant plus
 * grand qu'elle a de projets. La carte suit la liste : elle ne garde que les
 * villes montrées et se cadre sur elles. Survoler un point montre l'aperçu de
 * la ville et allume sa ligne dans la liste, le cliquer ouvre sa page. */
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

const fondVoulu = async () => pickBasemap(await lireFonds(), { theme: theme.value })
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
  const gardes = props.montrees && donnees().features.filter((f) => props.montrees.includes(f.properties.slug))
  // Toutes les villes, ou aucune (une recherche sans résultat) : la France, jamais
  // le cadre de la frappe d'avant
  if (!gardes?.length) {
    carte.fitBounds(FRANCE, { padding: telephone.value ? 16 : 48, duration: duree, essential: true })
    return
  }
  cadrer(carte, gardes, { maxZoom: 9, marge: telephone.value ? 28 : 80, duree })
}

function allumer(slug) {
  if (!carte?.getSource(SOURCE) || slug === survol) return
  if (survol) carte.setFeatureState({ source: SOURCE, id: survol }, { survol: false })
  survol = slug
  if (slug) carte.setFeatureState({ source: SOURCE, id: slug }, { survol: true })
}

// L'aperçu de la ville survolée, le même que celui des projets sur une carte
const apercu = shallowRef(null)
function montrerApercu(f, point) {
  if (!matchMedia('(hover: hover)').matches) return
  const n = f.properties.count
  apercu.value = {
    x: point.x,
    y: point.y,
    contenu: { cle: f.properties.slug, titre: f.properties.label, precision: pluriel(n, 'projet', 'projets'), action: 'Voir ses projets' },
  }
}

onMounted(async () => {
  try {
    const [fond, { nouvelleCarte }] = await Promise.all([fondVoulu(), chargerMoteur()])
    // La page a pu être quittée pendant que le moteur arrivait
    if (!conteneur.value) return
    carte = nouvelleCarte(conteneur.value, fond, {
      navigation: false,
      bounds: FRANCE,
      fitBoundsOptions: { padding: telephone.value ? 16 : 48 },
      // L'arrivée : la France vue un peu de biais, qui se pose à plat
      ...(sansAnimation.value ? {} : { pitch: 32, bearing: -10 }),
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
      montrerApercu(f, e.point)
      emit('survol', f.properties.slug)
    })
    carte.on('mouseleave', POINTS, () => {
      carte.getCanvas().style.cursor = ''
      allumer(null)
      apercu.value = null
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
  carte?.remove()
})

watch(theme, async () => {
  if (!carte) return
  // Le point prend l'encre du nouveau thème
  changerFond(carte, await fondVoulu(), () => {
    retirerCouches(carte, [POINTS, HALO, SOURCE])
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
  <div class="relative size-full transition-opacity duration-1000 ease-sortie" :class="prete ? 'opacity-100' : 'opacity-0'">
    <div ref="conteneur" class="size-full" role="region" aria-label="Carte des villes" />
    <ApercuSurvol :etat="apercu" />
  </div>
</template>
