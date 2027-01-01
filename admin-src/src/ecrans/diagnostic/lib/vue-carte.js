/**
 * La vue de la carte du diagnostic, réglée par l'assistant ou à la main
 * (useConversation) : le relief du terrain, le trafic du moment en couleurs
 * sur les routes, l'époque où elle remonte, l'inclinaison et l'orientation. Le
 * fond lui-même (plan ou satellite, lumière, volumes) se règle dans fond.js.
 * Ses sources et ses calques portent le préfixe « vue- » : ils restent quand
 * une réponse laisse la place à une autre (viderReponse ne retire que
 * « dg- »), et se reposent à chaque fond posé.
 */
import { CONTEXTE, SUR_LE_FOND, poserCouche } from '@/lib/carte/outils.js'
import { retirerCouches, sansAnimation } from '@/lib/carte/fond-pose.js'
import { sourceEpoque } from '@/lib/carte/tuiles-ign.js'
import { TRAFIC } from './carte.js'
import { epoqueDeLaVue, partBornee } from './epoque.js'

const RELIEF = 'vue-relief'
const OMBRAGE = 'vue-ombrage'
const DIRECT = 'vue-trafic'
const EPOQUE = 'vue-epoque'
// Le relief que le plan de Mapbox pose de lui-même : il s'efface en ville (à partir du zoom 13,7), là où l'on veut
// justement le voir. Le relief demandé le garde à tous les zooms, un peu accentué pour que les pentes d'une ville se lisent.
const RELIEF_DU_PLAN = ['interpolate', ['linear'], ['zoom'], 6, 0, 7, 1, 12, 1, 13.7, 0]
const RELIEF_ACCENTUE = 1.5

function poserRelief(map, actif, { sombre, satellite }) {
  if (!map.getSource(RELIEF)) {
    if (!actif) return
    map.addSource(RELIEF, { type: 'raster-dem', url: 'mapbox://mapbox.mapbox-terrain-dem-v1', tileSize: 512, maxzoom: 14 })
  }
  map.setTerrain({ source: RELIEF, exaggeration: actif ? RELIEF_ACCENTUE : RELIEF_DU_PLAN })
  // Sur le plan, un ombrage léger fait lire les pentes même vue de dessus ; une photo porte déjà ses ombres.
  const ombre = actif && !satellite
  if (ombre && !map.getLayer(OMBRAGE)) map.addLayer({ id: OMBRAGE, type: 'hillshade', source: RELIEF, slot: 'bottom', paint: { 'hillshade-exaggeration': 0.35, 'hillshade-emissive-strength': 1 } })
  if (!map.getLayer(OMBRAGE)) return
  map.setLayoutProperty(OMBRAGE, 'visibility', ombre ? 'visible' : 'none')
  map.setPaintProperty(OMBRAGE, 'hillshade-shadow-color', sombre ? '#000000' : '#5b6170')
  map.setPaintProperty(OMBRAGE, 'hillshade-highlight-color', sombre ? '#4a4a55' : '#ffffff')
  map.setPaintProperty(OMBRAGE, 'hillshade-accent-color', sombre ? '#111114' : '#7c8190')
}

// Le trafic du moment, tel que Mapbox le mesure : chaque sens de circulation de son côté de la route.
function poserTraficDuMoment(map, actif) {
  if (!map.getSource(DIRECT)) {
    if (!actif) return
    map.addSource(DIRECT, { type: 'vector', url: 'mapbox://mapbox.mapbox-traffic-v1' })
  }
  poserCouche(map, {
    id: DIRECT, type: 'line', source: DIRECT, 'source-layer': 'traffic', metadata: CONTEXTE, filter: ['has', 'congestion'],
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': ['match', ['get', 'congestion'], 'low', TRAFIC.fluide, 'moderate', TRAFIC.ralenti, 'heavy', TRAFIC.dense, 'severe', TRAFIC.bouche, TRAFIC.inconnu],
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, 1, 13, 2, 16, 4.5, 19, 9],
      'line-offset': ['interpolate', ['exponential', 1.5], ['zoom'], 10, 0.5, 16, 2.5, 19, 5],
      'line-opacity': 0.9,
    },
  })
  map.setLayoutProperty(DIRECT, 'visibility', actif ? 'visible' : 'none')
}

/*
 * L'époque où la conversation remonte (epoque.js) : la photographie ou la
 * carte ancienne de l'IGN, posée sur la photo d'aujourd'hui (fond.js), sous
 * ses noms et sous tout ce que la réponse dessine. C'est une couche de la même
 * carte, jamais une seconde carte : `part` dose ce qu'on en voit, de 0
 * (aujourd'hui) à 1 (l'époque seule). Une autre époque remplace la source,
 * et dit jusqu'où la carte s'approche : une carte dessinée n'est qu'agrandie
 * au-delà du niveau où son trait reste net (`nette` du catalogue), la carte
 * s'y arrête, comme la carte postale.
 */
function poserEpoque(map, vue, part) {
  const e = epoqueDeLaVue(vue)
  if (map.__epoque !== e?.id) {
    retirerCouches(map, [EPOQUE])
    map.setMaxZoom(e?.nette ?? null)
  }
  map.__epoque = e?.id
  if (!e) return
  if (!map.getSource(EPOQUE)) map.addSource(EPOQUE, sourceEpoque(e))
  poserCouche(map, { id: EPOQUE, type: 'raster', source: EPOQUE, metadata: SUR_LE_FOND, paint: { 'raster-opacity': partBornee(part) } })
}

/** Dose l'époque sur la carte, au fil du curseur : rien ne se recharge. */
export function doserEpoque(map, part) {
  if (map.getLayer(EPOQUE)) map.setPaintProperty(EPOQUE, 'raster-opacity', partBornee(part))
}

const ecart = (a, b) => Math.abs(((a - b + 540) % 360) - 180)

/**
 * L'inclinaison et l'orientation voulues. La carte ne bouge que si elles
 * changent : un geste de la personne (en volume, on tourne la carte du clic
 * droit ou à deux doigts) n'est pas défait à chaque réglage. `map.__camera`
 * les garde pour le cadrage (dessin.js), qui sinon remettrait la carte à plat.
 */
function poserCamera(map, vue, anime) {
  const voulue = { pitch: vue.inclinaison ?? 0, bearing: vue.orientation ?? 0 }
  const avant = map.__camera
  map.__camera = voulue
  map.__inclinaisonDemandee = vue.inclinaison != null
  gestes(map)
  if (avant && avant.pitch === voulue.pitch && avant.bearing === voulue.bearing) return
  const cible = cameraVoulue(map)
  if (Math.abs(map.getPitch() - cible.pitch) < 0.5 && ecart(map.getBearing(), cible.bearing) < 0.5) return
  map.easeTo({ ...cible, duration: anime && !sansAnimation() ? 900 : 0 })
}

// Une carte inclinée ou tournée se tourne et s'incline aussi à la main ; à plat, elle reste à plat.
function gestes(map) {
  const c = cameraVoulue(map), enVolume = c.pitch > 0 || c.bearing !== 0
  for (const geste of [map.dragRotate, map.touchPitch]) geste?.[enVolume ? 'enable' : 'disable']()
  map.touchZoomRotate?.[enVolume ? 'enableRotation' : 'disableRotation']()
}

// L'inclinaison qui fait lire des aires dressées en volume, quand la conversation n'en a pas demandé une autre.
const INCLINAISON_DES_VOLUMES = 52

/**
 * La carte montre-t-elle des aires dressées en volume (dessin.js) : elle
 * s'incline alors pour qu'on les lise, sauf une carte figée dans un document
 * (`map.__plate`, image-carte.js), qui reste vue d'en haut.
 */
export function marquerVolumes(map, oui) {
  map.__volumes = oui && !map.__plate
  gestes(map)
}

/**
 * Pose la vue `vue` sur la carte : à chaque fond posé (anime faux), puis à
 * chaque réglage. `sombre` : les encres de la carte (fond.js, carteSombre) ;
 * `part` : ce qu'on voit de l'époque, réglé au curseur de la carte.
 */
export function poserVue(map, vue = {}, { sombre = false, anime = true, part = 1 } = {}) {
  poserEpoque(map, vue, part)
  poserRelief(map, Boolean(vue.relief), { sombre, satellite: vue.fond === 'satellite' || Boolean(epoqueDeLaVue(vue)) })
  poserTraficDuMoment(map, Boolean(vue.trafic))
  poserCamera(map, vue, anime)
}

/** L'inclinaison et l'orientation qu'un cadrage garde (dessin.js). */
export function cameraVoulue(map) {
  const c = map.__camera || { pitch: map.getPitch(), bearing: map.getBearing() }
  return map.__volumes && !map.__inclinaisonDemandee ? { ...c, pitch: Math.max(c.pitch, INCLINAISON_DES_VOLUMES) } : c
}
