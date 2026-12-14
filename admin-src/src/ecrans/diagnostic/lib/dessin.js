/**
 * Le dessin d'une réponse sur la carte : la zone étudiée en violet (les zones
 * atteintes en N minutes, nommées de leur durée sur leur contour), le trafic
 * d'un itinéraire par tronçon, les temps de trajet en bleu, les couches
 * calculées par les outils (classements, lieux, lignes, chaleur au km), les
 * couches de données selon le plan de carte.js, et les repères des renvois,
 * écartés en éventail quand ils se recouvrent.
 *
 * `preparer` pose les sources et les calques fixes une fois par style (et de
 * nouveau après un changement de thème) ; `dessiner` les remplit et règle
 * chaque couche ; `cadrer` choisit ce que la carte montre.
 */
import { POLICE } from '@/lib/carte/nouvelle.js'
import { poserCouche, stylePose } from '@/lib/carte/outils.js'
import { emprise as empriseDe } from '@/lib/geo.js'
import { EFFECTIF_MIN, GRIS_CONTEXTE, SANS_VALEUR, TRAFIC, VIOLET, couleurRenvoi, encreDesLieux, etiquettesDe, etiquettesEnDouble, etiquettesRepetees, gardees, miseEnAvant, montre, ordreDesNoms, rampeTemps, remplit, retenuDuClassement, rgba, tailleDEmpreinte, tempsRecouverts } from './carte.js'
import { repere } from './texte.js'
import { cameraVoulue, marquerVolumes } from './vue-carte.js'
import { objetsDuCadre } from './cadrage.js'
import { intensiteDeChaleur, rayonDeChaleur } from './chaleur.js'
import { masquerNomsEnDouble } from './noms-en-double.js'
import { calquesDeLaRue, marquerLaRue, rueSurLaCarte, traceDeSequence, tracesDeLaRue } from './rue-sur-la-carte.js'

const VIDE = { type: 'FeatureCollection', features: [] }
const SURFACE = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
const collection = (features) => ({ type: 'FeatureCollection', features })
// L'intensité d'une chaleur se calcule une fois par couche d'une réponse (et de nouveau si ses points changent).
const chaleurs = new WeakMap()
function intensiteDe(r, k) {
  const pts = r.ov.filter((f) => f.properties.layer === k && f.geometry?.type === 'Point').map((f) => f.geometry.coordinates)
  const parCouche = chaleurs.get(r) || chaleurs.set(r, new Map()).get(r), cle = `${k}:${pts.length}`
  if (!parCouche.has(cle)) parCouche.set(cle, intensiteDeChaleur(pts))
  return parCouche.get(cle)
}
const encres = (sombre) => ({ texte: encreDesLieux(sombre), ...(sombre ? { halo: '#0a0a0a', trait: '#0a0a0a', rues: '#d4d4d8', zone: '#d9ccf5' } : { halo: '#ffffff', trait: '#ffffff', rues: '#2b2b44', zone: '#4b2a8a' }) })
// Les objets qui s'ouvrent d'un clic, en plus des couches de données : les renvois, les rues classées, les temps de trajet, le trafic.
// Au-delà de ce nombre de repères, ils ne portent plus leur numéro sur la carte.
export const RENVOIS_NUMEROTES = 15
const CLIQUABLES = ['dg-renvois', 'dg-classe-point', 'dg-temps-point', 'dg-temps-fond', 'dg-trafic']
// Les couleurs, tailles et opacités d'une réponse changent sans transition. Pendant celle de Mapbox, une
// propriété qui passe d'une valeur par objet (un dégradé) à une valeur unique garde l'ancienne, quand les
// objets redessinés attendent déjà la nouvelle : le dessin lève à chaque image et la carte reste blanche.
const CHANGEANTES = {
  fill: ['fill-color', 'fill-opacity'],
  line: ['line-color', 'line-opacity', 'line-width'],
  circle: ['circle-color', 'circle-radius', 'circle-opacity', 'circle-stroke-color', 'circle-stroke-width'],
  symbol: ['text-color', 'text-halo-color', 'text-opacity'],
  heatmap: ['heatmap-intensity', 'heatmap-radius', 'heatmap-opacity'],
  'fill-extrusion': ['fill-extrusion-color', 'fill-extrusion-height', 'fill-extrusion-opacity'],
}
const sansTransition = (calque) => ({ ...calque, paint: { ...Object.fromEntries((CHANGEANTES[calque.type] || []).map((p) => [`${p}-transition`, { duration: 0, delay: 0 }])), ...calque.paint } })
const poser = (map, calque, avant) => poserCouche(map, sansTransition(calque), avant)
// Le voile de la zone étudiée s'efface de près : dans une rue, la zone couvre tout l'écran, et ses voiles superposés (la
// commune, son arrondissement) teintaient toute la carte de violet.
const voile = (opacite) => ['interpolate', ['linear'], ['zoom'], 12.5, opacite, 14.5, 0]
// Le trait d'une rue ou d'un trajet étudié ; sous des lignes de données qui le suivent, une large bande pâle.
const TRAIT = ['interpolate', ['linear'], ['zoom'], 11, ['case', ['==', ['get', 'route'], true], 4, 1.5], 17, ['case', ['==', ['get', 'route'], true], 7, 3.5]]
const BANDE = ['interpolate', ['linear'], ['zoom'], 11, 9, 17, 18]

/** Les calques interactifs d'une carte (renvois et objets), pour le clic et le pointeur. */
export const calquesInteractifs = (map) => (stylePose(map)?.layers || []).map((l) => l.id).filter((id) => CLIQUABLES.includes(id) || /~(pt|line|fill|vol)$/.test(id))

/** Pose les sources et les calques fixes de la carte d'une réponse. */
export function preparer(map, { sombre = false } = {}) {
  const E = encres(sombre)
  map.__sombre = sombre
  for (const s of ['dg-zone', 'dg-rue', 'dg-ov', 'dg-renvois', 'dg-renvois-liens', 'dg-etiquettes', 'dg-renvois-n']) if (!map.getSource(s)) map.addSource(s, { type: 'geojson', data: VIDE })
  const ajouter = (calque) => poser(map, calque)
  const eau = ['in', 'eau', ['coalesce', ['get', 'categorie'], '']]
  const surface = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
  ajouter({ id: 'dg-zone-fond', type: 'fill', source: 'dg-zone', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': VIOLET, 'fill-opacity': voile(0.07) } })
  ajouter({ id: 'dg-zone-bord', type: 'line', source: 'dg-zone', filter: ['==', '$type', 'Polygon'], paint: { 'line-color': VIOLET, 'line-width': 2 } })
  ajouter({ id: 'dg-zone-bande', type: 'line', source: 'dg-zone', filter: ['==', '$type', 'LineString'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-opacity': 0.08, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 10, ['max', 4, ['*', ['coalesce', ['get', 'meters'], 30], 0.0185]], 20, ['max', 6, ['*', ['coalesce', ['get', 'meters'], 30], 18.94]]] } })
  // Un itinéraire tracé en couleurs de trafic garde sa marge violette, sans son trait.
  ajouter({ id: 'dg-zone-trait', type: 'line', source: 'dg-zone', filter: ['all', ['==', ['geometry-type'], 'LineString'], ['!=', ['get', 'couverte'], true]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-width': TRAIT } })
  // Une rue en séquences dont la réponse dessine la coupe : la rue elle-même, à l'échelle, sur son tracé (rue-sur-la-carte.js).
  for (const calque of calquesDeLaRue({ sombre, marque: VIOLET })) ajouter(calque)
  // Le trafic d'un itinéraire en voiture, tronçon par tronçon, sur un liseré du fond pour se détacher des routes.
  const trafic = ['==', ['get', 'layer'], 'trafic']
  ajouter({ id: 'dg-trafic-bord', type: 'line', source: 'dg-ov', filter: trafic, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': E.trait, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 6.5, 17, 12] } })
  ajouter({ id: 'dg-trafic', type: 'line', source: 'dg-ov', filter: trafic, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'niveau'], 'fluide', TRAFIC.fluide, 'ralenti', TRAFIC.ralenti, 'dense', TRAFIC.dense, 'bouche', TRAFIC.bouche, TRAFIC.inconnu], 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 17, 7.5] } })
  // Le lieu d'origine (un lac, un parc) quand la zone étudiée est ce lieu plus une marge.
  ajouter({ id: 'dg-lieu-fond', type: 'fill', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'place_outline'], surface], paint: { 'fill-color': ['case', eau, '#5b9bd5', '#9a9aa6'], 'fill-opacity': 0.22 } })
  ajouter({ id: 'dg-lieu-bord', type: 'line', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'place_outline'], surface], paint: { 'line-color': ['case', eau, '#3f7fb8', '#7a7a86'], 'line-width': 1 } })
  // Temps de trajet : les quartiers ou les communes de départ en aplat, du bleu le plus clair (le plus court) au plus foncé.
  const temps = ['==', ['get', 'layer'], 'temps_trajet'], aDesMinutes = ['has', 'minutes']
  ajouter({ id: 'dg-temps-fond', type: 'fill', source: 'dg-ov', filter: ['all', temps, surface, aDesMinutes], paint: { 'fill-color': GRIS_CONTEXTE, 'fill-opacity': 0.62 } })
  ajouter({ id: 'dg-temps-bord', type: 'line', source: 'dg-ov', filter: ['all', temps, surface], paint: { 'line-color': ['case', aDesMinutes, E.trait, E.texte], 'line-width': ['case', aDesMinutes, 0.8, 1.5], 'line-opacity': ['case', aDesMinutes, 0.9, 0.6] } })
  // Quartiers ou communes classés : du plus foncé (rang 1) au plus clair.
  ajouter({ id: 'dg-aires-fond', type: 'fill', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'area_rank'], paint: { 'fill-color': E.texte, 'fill-opacity': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.03, 1, 0.55] } })
  ajouter({ id: 'dg-aires-bord', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'area_rank'], paint: { 'line-color': E.texte, 'line-width': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.6, 1, 1.6], 'line-opacity': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.35, 1, 0.9] } })
  ajouter({ id: 'dg-classe', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'hotspots'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': E.texte, 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 16, 9] } })
  ajouter({ id: 'dg-chaleur-km', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'route_heat'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 16, 8], 'line-color': ['interpolate', ['linear'], ['coalesce', ['get', 'per_km'], 0], 0, '#f3e79b', 20, '#f59e0b', 60, '#dc2626', 150, '#5c0011'] } })
  ajouter({ id: 'dg-lignes-tc', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'transit_line'], paint: { 'line-color': ['coalesce', ['get', 'couleur'], ['get', 'color'], '#1d3557'], 'line-width': 3, 'line-opacity': 0.8 } })
  ajouter({ id: 'dg-rues', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'named'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': E.rues, 'line-opacity': 0.4, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.5, 16, 4] } })
  // Le point d'où part une zone atteinte en N minutes, à l'encre comme une arrivée de temps de trajet.
  ajouter({ id: 'dg-depart-zone', type: 'circle', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'depart_zone'], paint: { 'circle-color': E.texte, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 4.5, 16, 7], 'circle-stroke-color': E.trait, 'circle-stroke-width': 2 } })
  // Les lieux d'un temps de trajet : coloriés de leurs minutes, ou à l'encre pour ceux qui n'en portent pas (l'arrivée commune).
  ajouter({ id: 'dg-temps-point', type: 'circle', source: 'dg-ov', filter: ['all', temps, ['==', ['geometry-type'], 'Point']], paint: { 'circle-color': E.texte, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, ['case', aDesMinutes, 5, 4.5], 16, ['case', aDesMinutes, 9, 7]], 'circle-stroke-color': E.trait, 'circle-stroke-width': 2 } })
  ajouter({ id: 'dg-classe-point', type: 'circle', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'hotspots'], ['==', ['geometry-type'], 'Point']], paint: { 'circle-radius': 8, 'circle-color': E.texte, 'circle-stroke-color': E.trait, 'circle-stroke-width': 2 } })
  const texte = (filtre, layout, paint = {}) => ({ type: 'symbol', source: 'dg-etiquettes', filter: filtre, layout: { 'text-font': POLICE, 'text-size': 12, ...layout }, paint: { 'text-color': E.texte, 'text-halo-color': E.halo, 'text-halo-width': 2, ...paint } })
  ajouter({ id: 'dg-classe-rang', ...texte(['==', ['get', 'layer'], 'hotspots_label'], { 'text-field': ['let', 'n', ['to-string', ['get', 'rang']], ['case', ['<=', ['to-number', ['get', 'rang']], 5], ['concat', ['var', 'n'], ' · ', ['get', 'text']], ['var', 'n']]], 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.6, 'text-max-width': 12, 'symbol-sort-key': ['to-number', ['get', 'rang']] }, { 'text-color': '#ffffff', 'text-halo-color': '#7a1023', 'text-halo-width': 3 }) })
  ajouter({ id: 'dg-aires-rang', ...texte(['==', ['get', 'layer'], 'area_rank_label'], { 'text-field': ['concat', ['to-string', ['get', 'rang']], ' · ', ['get', 'text'], ['case', ['!=', ['get', 'valeur'], ''], ['concat', '\n', ['get', 'valeur']], '']], 'text-max-width': 9, 'symbol-sort-key': ['to-number', ['get', 'rang']] }, {}) })
  ajouter({ id: 'dg-etiquette-ligne', ...texte(['all', ['has', 'etiquette'], ['!=', ['geometry-type'], 'Point']], { 'symbol-placement': 'line-center', 'text-rotation-alignment': 'viewport', 'text-pitch-alignment': 'viewport', 'text-field': ['get', 'etiquette'], 'text-size': 13, 'text-padding': 14 }, { 'text-color': ['case', ['has', 'couleur'], '#ffffff', E.texte], 'text-halo-color': ['coalesce', ['get', 'couleur'], E.halo], 'text-halo-width': ['case', ['has', 'couleur'], 5, 2.5] }) })
  ajouter({ id: 'dg-etiquette-point', ...texte(['all', ['has', 'etiquette'], ['==', ['geometry-type'], 'Point'], ['!=', ['get', 'layer'], 'temps_trajet_label']], { 'text-field': ['get', 'etiquette'], 'text-anchor': 'top', 'text-offset': [0, 0.7], 'text-max-width': 9, 'text-optional': true }) })
  // Les minutes d'un temps de trajet, au point d'où il est calculé, placées autour de lui pour ne pas couvrir sa pastille.
  ajouter({ id: 'dg-temps-minutes', ...texte(['==', ['get', 'layer'], 'temps_trajet_label'], { 'text-field': ['get', 'etiquette'], 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.95, 'text-padding': 2 }) })
  ajouter({ id: 'dg-rues-nom', ...texte(['==', ['get', 'layer'], 'named_label'], { 'text-field': ['get', 'text'], 'text-max-width': 10 }) })
  // La durée de chaque zone atteinte en N minutes, écrite le long de son contour.
  ajouter({ id: 'dg-zone-minutes', type: 'symbol', source: 'dg-zone', filter: ['has', 'minutes'], layout: { 'symbol-placement': 'line', 'symbol-spacing': 320, 'text-field': ['concat', ['to-string', ['get', 'minutes']], ' min'], 'text-font': POLICE, 'text-size': 12, 'text-keep-upright': true }, paint: { 'text-color': E.zone, 'text-halo-color': E.halo, 'text-halo-width': 2 } })
  // Les objets d'un renvoi de groupe (« 6 accidents en 2020 ») cerclés quand on le choisit.
  ajouter({ id: 'dg-groupe-ligne', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'ref'], ''], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-width': 7, 'line-opacity': 0.45 } })
  ajouter({ id: 'dg-groupe', type: 'circle', source: 'dg-ov', filter: ['==', ['get', 'ref'], ''], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 6, 16, 11], 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': VIOLET, 'circle-stroke-width': 2.5 } })
  ajouter({ id: 'dg-renvois-liens', type: 'line', source: 'dg-renvois-liens', paint: { 'line-color': E.texte, 'line-width': 1.2, 'line-opacity': 0.55 } })
  // Un repère discret (au-delà de RENVOIS_NUMEROTES) n'est qu'un point sans numéro, tant qu'on ne survole pas sa ligne.
  const focus = ['to-boolean', ['get', 'focus']], discret = ['all', ['to-boolean', ['get', 'discret']], ['!', focus]]
  ajouter({ id: 'dg-renvois', type: 'circle', source: 'dg-renvois', paint: { 'circle-radius': ['case', focus, 13, discret, 4, 10], 'circle-color': ['get', 'color'], 'circle-stroke-color': ['case', focus, VIOLET, '#ffffff'], 'circle-stroke-width': ['case', focus, 3, discret, 1, 2] } })
  ajouter({ id: 'dg-renvois-n', type: 'symbol', source: 'dg-renvois-n', filter: ['!', discret], layout: { 'text-field': ['get', 'n'], 'text-size': 11, 'text-allow-overlap': true, 'text-font': POLICE }, paint: { 'text-color': '#ffffff' } })
  map.__donnees = new Set()
  map.__signature = null
  map.__rue = null
  map.__renvois = []
}

/**
 * Le nom d'une rue posé sur le seul accident de la carte le cachait (Chenôve, accidents de nuit) : Mapbox écarte des
 * étiquettes l'une de l'autre, jamais d'un cercle. Chaque pastille a donc une empreinte invisible de sa taille, et Mapbox
 * place les étiquettes du calque le plus haut d'abord : les empreintes passent au-dessus des étiquettes des lignes et des
 * aires, qui s'en écartent ou se taisent, et sous celles des points, qui restent collées à leur pastille.
 */
function garderLesPastilles(map, plan) {
  const points = Object.keys(plan.couches).filter((k) => map.getLayoutProperty(`${k}~garde`, 'visibility') !== 'none')
  for (const k of Object.keys(plan.couches)) map.moveLayer(`${k}~garde`)
  for (const id of [...ETIQUETTES_DE_POINTS, ...points.map((k) => `${k}~lab`)]) if (map.getLayer(id)) map.moveLayer(id)
}

/** Retire ce qu'une réponse a posé sur la carte : elle revient à l'accueil. */
export function viderReponse(map) {
  const style = stylePose(map)
  if (!style) return
  masquerNomsEnDouble(map, [])
  for (const l of [...style.layers].reverse()) if (l.id.startsWith('dg-') || l.id.includes('~')) map.removeLayer(l.id)
  for (const s of Object.keys(style.sources)) if (s.startsWith('dg-')) map.removeSource(s)
  map.__donnees = new Set()
  map.__signature = null
  map.__rue = null
  map.__renvois = []
}

/** Agrandit les repères des renvois `refs` (celui qu'on survole, celui qu'on a choisi), sans redessiner le reste. */
export function marquerRenvois(map, refs) {
  marquerLaRue(map, refs)
  if (!map.__renvois?.length) return
  map.__renvois = map.__renvois.map((p) => ({ ...p, properties: { ...p.properties, focus: refs.includes(p.properties.ref) } }))
  eventail(map)
}

// Les calques d'une couche de données : chaleur, aplats, volumes, lignes, pastilles, étiquettes.
const COUCHE = ['heat', 'fill', 'vol', 'line', 'pt', 'garde', 'lab']
// L'empreinte invisible d'une pastille (carré transparent de 24 px), mise à la taille de son cercle : garderLesPastilles.
const EMPREINTE = 'dg-empreinte'
// Les étiquettes fixes posées à côté d'un point (rang d'un lieu classé, nom d'un objet, minutes d'un trajet, numéro d'un
// renvoi) : placées avant les empreintes, elles ne s'écartent pas de leur propre point.
const ETIQUETTES_DE_POINTS = ['dg-classe-rang', 'dg-etiquette-point', 'dg-temps-minutes', 'dg-renvois-n']
// La hauteur de la plus haute aire dressée en volume : une part de l'étendue de sa couche, pour que les écarts se lisent
// à l'échelle où on la regarde (des carreaux de 200 m sur toute une métropole comme des quartiers d'une ville).
const PART_DE_L_ETENDUE = 0.15
function hauteurDesVolumes(r, k) {
  const b = emprise(r.ov.filter((f) => f.properties.layer === k))
  if (!b) return 0
  const [[o, s], [e, n]] = b, m = 111320
  const diagonale = Math.hypot((e - o) * m * Math.cos((((s + n) / 2) * Math.PI) / 180), (n - s) * m)
  return Math.min(8000, Math.max(300, diagonale * PART_DE_L_ETENDUE))
}

/** Retire les calques des couches de données d'une réponse précédente. */
function retirerCouches(map, gardees) {
  for (const k of map.__donnees || []) {
    if (gardees.has(k)) continue
    for (const x of COUCHE) if (map.getLayer(`${k}~${x}`)) map.removeLayer(`${k}~${x}`)
    map.__donnees.delete(k)
  }
}

/**
 * Remplit la carte avec la réponse `r` selon son plan. `focus` : la référence
 * du renvoi choisi, cerclée de violet avec ses membres quand c'est un groupe.
 */
export function dessiner(map, r, plan, { focus = null } = {}) {
  if (!map.getSource('dg-ov')) return
  const sombre = map.__sombre, E = encres(sombre)
  const retenu = retenuDuClassement(r)
  // Une zone que Mapbox calcule n'a son tracé qu'une fois le calcul refait dans la page (trajets.js).
  map.getSource('dg-zone').setData(collection(r.zones.filter((z) => z.geometry)))
  if (map.__rue !== r.coupes) { map.__rue = r.coupes; map.getSource('dg-rue')?.setData(rueSurLaCarte(r.coupes)) }
  // Une zone faite de dizaines de communes : leurs limites restent fines et pâles, sinon elles recouvrent les données.
  const anneaux = r.zones.reduce((a, z) => a + (z.geometry?.type === 'MultiPolygon' ? z.geometry.coordinates.length : z.geometry?.type === 'Polygon' ? 1 : 0), 0)
  map.setPaintProperty('dg-zone-bord', 'line-width', anneaux > 4 ? 0.8 : 2)
  map.setPaintProperty('dg-zone-bord', 'line-opacity', anneaux > 4 ? 0.45 : 1)
  map.setPaintProperty('dg-zone-fond', 'fill-opacity', voile(anneaux > 4 ? 0.03 : 0.07))
  // Un tracé que ses lignes détaillées recouvrent (un réseau dessiné ligne par ligne) n'est pas redessiné en violet.
  const couvert = Object.values(r.pres).some((p) => p.couvre_la_zone)
  map.setLayoutProperty('dg-zone-trait', 'visibility', couvert ? 'none' : 'visible')
  // Des lignes de données posées sur le trajet (les pistes qui le suivent) se perdaient dans son trait violet, plus large
  // qu'elles : le trait devient une large bande pâle, et elles se lisent dedans.
  const lignesDessus = Object.entries(plan.styles).some(([k, st]) => st.forme === 'lignes' && !st.fond && r.ov.some((f) => f.properties.layer === k))
  map.setPaintProperty('dg-zone-trait', 'line-width', lignesDessus ? BANDE : TRAIT)
  map.setPaintProperty('dg-zone-trait', 'line-opacity', lignesDessus ? 0.25 : 1)
  map.setLayoutProperty('dg-zone-bande', 'visibility', couvert || r.composition?.cadrage === 'cites' ? 'none' : 'visible')
  const cite = retenu.unitesCitees.length ? ['in', ['get', 'text'], ['literal', retenu.unitesCitees]] : true
  map.setPaintProperty('dg-aires-fond', 'fill-opacity', ['case', cite, ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.03, 1, 0.55], 0.02])
  map.setPaintProperty('dg-aires-bord', 'line-opacity', ['case', cite, ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.35, 1, 0.9], 0.15])
  map.setPaintProperty('dg-classe', 'line-opacity', ['case', retenu.rangsCites.length ? ['in', ['to-number', ['get', 'rang']], ['literal', retenu.rangsCites]] : ['<=', ['to-number', ['get', 'rang']], 5], 0.85, 0.25])
  // Les temps de trajet sur l'échelle de la réponse : du plus court au plus long, les six bleus répartis.
  const rampe = rampeTemps(sombre), ech = r.echelleTemps
  const couleurTemps = !ech ? GRIS_CONTEXTE : ech.max <= ech.min ? rampe[3] : ['interpolate', ['linear'], ['get', 'minutes'], ...rampe.flatMap((c, i) => [ech.min + (i * (ech.max - ech.min)) / (rampe.length - 1), c])]
  // Au-delà de la durée que la personne a dite, les lieux restent en retrait, gris et plus petits.
  const hors = ['has', 'hors']
  // Un lieu qu'une couche du premier plan colorie déjà garde son contour et ses minutes écrites, sans second aplat.
  const sous = tempsRecouverts(r, plan)
  const recouvert = sous.length ? ['in', ['concat', ['get', 'role'], ':', ['to-string', ['case', ['==', ['get', 'role'], 'arrivee'], ['get', 'j'], ['get', 'i']]]], ['literal', sous]] : false
  map.setPaintProperty('dg-temps-fond', 'fill-color', ['case', hors, GRIS_CONTEXTE, couleurTemps])
  map.setPaintProperty('dg-temps-fond', 'fill-opacity', ['case', recouvert, 0, hors, 0.25, 0.62])
  map.setPaintProperty('dg-temps-point', 'circle-color', ['case', hors, GRIS_CONTEXTE, ['has', 'minutes'], couleurTemps, E.texte])
  map.setPaintProperty('dg-temps-point', 'circle-radius', ['interpolate', ['linear'], ['zoom'], 11, ['case', hors, 3, ['has', 'minutes'], 5, 4.5], 16, ['case', hors, 5, ['has', 'minutes'], 9, 7]])
  // Les objets ne repartent vers la carte que s'ils ont changé (jusqu'à 3 000 par couche de contexte).
  const signature = `${r.id}:${r.versionCarte}:${JSON.stringify(retenu)}`
  if (map.__signature !== signature) {
    map.__signature = signature
    map.getSource('dg-ov').setData(collection(r.ov))
    map.getSource('dg-etiquettes').setData(collection(etiquettesDe(r, plan, retenu)))
  }
  // Trop de repères numérotés couvrent la carte (52 quartiers, 33 prix) : ils deviennent des points discrets, et le
  // numéro revient sur celui dont on survole la ligne.
  const discret = r.pins.length > RENVOIS_NUMEROTES
  // Un objet cité qui se voit déjà en aplat (un quartier d'une carte en dégradé) n'a pas besoin d'un point discret en son
  // centre : 52 points sombres, absents de la légende, couvraient les quartiers (banc B17, AD11). Il reprend son repère
  // numéroté quand on survole sa ligne.
  const enAplat = discret ? new Set(r.ov.filter((f) => /Polygon/.test(f.geometry?.type) && plan.styles[f.properties.layer]?.forme === 'surfaces' && montre(r, plan, f)).map((f) => f.properties.ref)) : new Set()
  map.__renvois = r.pins.map((p) => ({
    ...p,
    properties: { ...p.properties, color: couleurRenvoi(plan, p.properties.ref), focus: p.properties.ref === focus, n: repere(p.properties.n, plan.classement), ...(discret ? { discret: true } : {}), ...(enAplat.has(p.properties.ref) ? { aplat: true } : {}) },
  }))
  eventail(map)
  const groupe = focus && r.refs.find((x) => x.ref === focus && x.group)
  const membres = ['in', ['get', 'ref'], ['literal', groupe?.members || []]]
  map.setFilter('dg-groupe', ['all', ['==', ['geometry-type'], 'Point'], membres])
  map.setFilter('dg-groupe-ligne', ['all', ['!=', ['geometry-type'], 'Point'], membres])
  dessinerCouches(map, r, plan, E)
  masquerNomsEnDouble(map, calquesDeNoms(plan))
}

function dessinerCouches(map, r, plan, E) {
  retirerCouches(map, new Set(Object.keys(plan.couches)))
  const st = plan.styles
  // Des pastilles au premier plan sur un itinéraire : le tracé des remarques s'efface un peu.
  map.setPaintProperty('dg-chaleur-km', 'line-opacity', Object.entries(plan.couches).some(([k, m]) => !m.ligne && !st[k].fond && st[k].forme === 'pastilles') ? 0.4 : 1)
  let volumes = false
  for (const [k, m] of Object.entries(plan.couches)) {
    const s = st[k], c = plan.couleur(k), id = (x) => `${k}~${x}`, est = ['==', ['get', 'layer'], k]
    if (!map.getLayer(id('pt'))) {
      poser(map, { id: id('heat'), type: 'heatmap', source: 'dg-ov', filter: ['all', est, ['==', ['geometry-type'], 'Point']], paint: { 'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, rgba(c, 0), 0.2, rgba(c, 0.12), 0.5, rgba(c, 0.5), 0.8, rgba(c, 0.8), 1, c] } }, 'dg-classe')
      poser(map, { id: id('fill'), type: 'fill', source: 'dg-ov', filter: ['all', est, SURFACE] }, 'dg-classe')
      // Éclairés à demi : leurs côtés prennent l'ombre de la lumière du plan, et leur couleur reste celle de l'échelle.
      poser(map, { id: id('vol'), type: 'fill-extrusion', source: 'dg-ov', filter: ['all', est, SURFACE], paint: { 'fill-extrusion-emissive-strength': 0.6 } }, 'dg-classe')
      poser(map, { id: id('line'), type: 'line', source: 'dg-ov', filter: ['all', est, ['!=', ['geometry-type'], 'Point']], layout: { 'line-cap': 'round' } }, 'dg-temps-point')
      poser(map, { id: id('pt'), type: 'circle', source: 'dg-ov', filter: ['all', est, ['==', ['geometry-type'], 'Point']] }, 'dg-temps-point')
      if (!map.hasImage(EMPREINTE)) map.addImage(EMPREINTE, { width: 24, height: 24, data: new Uint8Array(24 * 24 * 4) })
      poser(map, { id: id('garde'), type: 'symbol', source: 'dg-ov', filter: ['all', est, ['==', ['geometry-type'], 'Point']], layout: { 'icon-image': EMPREINTE, 'icon-allow-overlap': true, 'icon-padding': 0 } })
      // Un nom que l'empreinte d'une pastille gêne essaie les quatre côtés de son point avant de se taire : posé d'office
      // sous lui, celui d'Is-sur-Tille tombait sur ses commerces et disparaissait (nuit du 10/12/2026).
      poser(map, { id: id('lab'), type: 'symbol', source: 'dg-ov', filter: est, layout: { 'text-font': POLICE, 'text-size': 12, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.8, 'text-padding': 4, 'text-max-width': 10, 'text-field': '' }, paint: { 'text-color': E.texte, 'text-halo-color': E.halo, 'text-halo-width': 2 } })
      map.__donnees.add(k)
    }
    map.setPaintProperty(id('heat'), 'heatmap-color', ['interpolate', ['linear'], ['heatmap-density'], 0, rgba(c, 0), 0.2, rgba(c, 0.12), 0.5, rgba(c, 0.5), 0.8, rgba(c, 0.8), 1, c])
    const expression = (cs) => cs.length && ['all', ...cs.map((x) => ['in', ['to-string', ['get', x.champ]], ['literal', x.valeurs.map(String)]])]
    // Seul ce que la couche garde est dessiné ; parmi eux, au premier plan, ce qui est mis en avant ressort et le reste pâlit.
    const seul = expression(gardees(r, k, s)), H = !s.fond && expression(miseEnAvant(r, k, s))
    const selon = (oui, non, sinon) => (H ? ['case', H, oui, non] : sinon)
    const visible = (x, oui) => map.setLayoutProperty(id(x), 'visibility', oui ? 'visible' : 'none')
    visible('heat', s.forme === 'chaleur')
    // Chaleur lisible quel que soit le nombre de points et leur étalement : réglée sur leur densité (lib/chaleur.js).
    if (s.forme === 'chaleur') {
      map.setPaintProperty(id('heat'), 'heatmap-intensity', intensiteDe(r, k))
      map.setPaintProperty(id('heat'), 'heatmap-radius', rayonDeChaleur())
    }
    map.setPaintProperty(id('heat'), 'heatmap-opacity', 0.7)
    // Des aires dressées en volume par un champ chiffré (des habitants par carreau, des accidents par quartier) : chacune
    // monte à la hauteur de sa valeur, dans sa couleur, et la carte s'incline pour les lire (vue-carte.js).
    const champHauteur = s.forme === 'surfaces' && !s.fond && m.surface && s.taille_par && m.nombres[s.taille_par]?.max > 0 ? s.taille_par : null
    volumes ||= Boolean(champHauteur)
    visible('line', (m.ligne || (m.surface && !champHauteur)) && s.forme !== 'masquee')
    // Un point ne se dessine ni en aire ni en trait : ceux d'une couche d'aires ou de tracés restent des pastilles.
    visible('pt', s.forme === 'pastilles' || (m.points > 0 && (s.forme === 'surfaces' || s.forme === 'lignes')) || (s.forme === 'chaleur' && H))
    map.setFilter(id('pt'), ['all', est, ['==', ['geometry-type'], 'Point'], ...(s.forme === 'chaleur' && H ? [H] : []), ...(seul ? [seul] : [])])
    map.setFilter(id('line'), ['all', est, ['!=', ['geometry-type'], 'Point'], ...(seul ? [seul] : [])])
    map.setFilter(id('heat'), ['all', est, ['==', ['geometry-type'], 'Point'], ...(seul ? [seul] : [])])
    // Couleur par valeur : une teinte par catégorie, ou un dégradé pour un champ chiffré aux valeurs nombreuses.
    const dg = plan.degrade(k), ech = !dg && s.couleur_par && m.champs[s.couleur_par] ? plan.echelle(k) : null
    // Un objet sans valeur dans ce champ prend le gris des valeurs absentes : Mapbox lit null comme 0, et le peignait à
    // une extrémité de l'échelle (banc B17, AD11 : 28 quartiers sans piscine ni gymnase en rouge, comme le plus mal doté).
    const champCouleur = dg ? dg.champ : ech?.length ? s.couleur_par : null
    const vide = champCouleur ? ['any', ['==', ['get', champCouleur], null], ['==', ['get', champCouleur], '']] : false
    const parValeur = dg ? ['case', vide, SANS_VALEUR, ['interpolate', ['linear'], ['to-number', ['get', dg.champ], dg.min], ...dg.paliers.flat()]]
      : ech?.length ? ['match', ['to-string', ['get', s.couleur_par]], ...ech.flatMap(([v, x]) => [String(v), x]), SANS_VALEUR] : null
    const couleurPoint = parValeur || c
    map.setPaintProperty(id('pt'), 'circle-color', couleurPoint)
    const zoom = (a, b) => ['interpolate', ['linear'], ['zoom'], 12, a, 17, b]
    const peu = !s.fond && m.n < 60
    // Un champ chiffré choisi pour la taille (un volume, des passages) : le cercle ou le trait grandit avec lui.
    const champVolume = s.taille_par && m.nombres[s.taille_par] ? s.taille_par : null
    const vmax = champVolume ? Math.max(0, m.nombres[champVolume].max) : 0
    const volume = champVolume ? ['sqrt', ['/', ['max', 0, ['to-number', ['coalesce', ['get', champVolume], 0], 0]], vmax || 1]] : 0
    const selonVolume = (x) => ['+', 2, ['*', x, volume]]
    const rayon = vmax > 0 && !s.fond
      ? ['interpolate', ['linear'], ['zoom'], 9, selonVolume(5), 12, selonVolume(10), 17, selonVolume(20)]
      : zoom(selon(6, 2, s.fond ? 2 : peu ? 6 : 4), selon(10, 4, s.fond ? 3.5 : peu ? 10 : 7))
    map.setPaintProperty(id('pt'), 'circle-radius', rayon)
    // Les pastilles du premier plan réservent leur place : les étiquettes des lignes et des aires s'en écartent.
    visible('garde', s.forme === 'pastilles' && !s.fond)
    map.setFilter(id('garde'), ['all', est, ['==', ['geometry-type'], 'Point'], ...(seul ? [seul] : [])])
    map.setLayoutProperty(id('garde'), 'icon-size', tailleDEmpreinte(rayon))
    // Position approchée (seule la rue ou la commune de l'adresse est connue) : un cercle vide, pour ne pas la prendre pour un lieu exact.
    const approchee = ['all', ['has', 'precision_localisation'], ['!=', ['get', 'precision_localisation'], 'adresse']]
    // Une valeur fondée sur trop peu d'observations (le champ qui les compte vient de l'assistant) est estompée.
    const champEffectif = !s.fond && s.effectif_par && m.nombres[s.effectif_par] ? s.effectif_par : null
    const estompe = (o) => (champEffectif ? ['case', ['<', ['to-number', ['coalesce', ['get', champEffectif], 0], 0], EFFECTIF_MIN], 0.22, o] : o)
    map.setPaintProperty(id('pt'), 'circle-opacity', ['case', approchee, 0, estompe(selon(0.95, 0.2, s.fond ? 0.35 : 0.9))])
    map.setPaintProperty(id('pt'), 'circle-stroke-color', ['case', approchee, couleurPoint, E.trait])
    map.setPaintProperty(id('pt'), 'circle-stroke-width', H ? ['case', approchee, 2, H, 1.5, 0] : s.fond ? ['case', approchee, 2, 0] : zoom(['case', approchee, 2, 0], ['case', approchee, 2, 1]))
    // Des aires de repère (les abords d'un lieu) se lisent à leur contour, à la couleur de la couche, sur un aplat très pâle.
    const repere = s.forme === 'surfaces' && s.fond
    map.setPaintProperty(id('line'), 'line-color', s.forme === 'surfaces' && !repere ? E.trait : parValeur || ['coalesce', ['get', 'couleur'], c])
    map.setPaintProperty(id('line'), 'line-width', vmax > 0 && m.ligne && !s.fond ? zoom(['+', 1, ['*', 6, volume]], ['+', 2, ['*', 12, volume]]) : r.pres[k]?.toujours && !s.fond ? zoom(4.5, 8) : zoom(selon(3, 1, 1.5), selon(7, 2.5, 4.5)))
    map.setPaintProperty(id('line'), 'line-opacity', repere ? 0.75 : selon(0.95, 0.18, s.fond ? 0.3 : 0.8))
    // Des aires coloriées : un aplat translucide, bordé d'un filet du fond pour séparer deux aires voisines.
    visible('fill', s.forme === 'surfaces' && !champHauteur)
    visible('vol', Boolean(champHauteur))
    if (champHauteur) {
      map.setFilter(id('vol'), ['all', est, SURFACE, ...(seul ? [seul] : [])])
      map.setPaintProperty(id('vol'), 'fill-extrusion-color', parValeur || c)
      map.setPaintProperty(id('vol'), 'fill-extrusion-height', ['*', hauteurDesVolumes(r, k), ['/', ['max', 0, ['to-number', ['coalesce', ['get', champHauteur], 0], 0]], m.nombres[champHauteur].max]])
      map.setPaintProperty(id('vol'), 'fill-extrusion-opacity', 0.9)
    }
    map.setFilter(id('fill'), ['all', est, SURFACE, ...(seul ? [seul] : [])])
    map.setPaintProperty(id('fill'), 'fill-color', parValeur || c)
    // Des aires coloriées par une valeur couvrent davantage : à 55 %, le fond de carte délavait l'échelle de couleur.
    map.setPaintProperty(id('fill'), 'fill-opacity', H ? ['case', H, 0.7, 0.12] : s.fond ? 0.12 : parValeur ? ['case', vide, 0.3, estompe(0.72)] : estompe(0.55))
    if (s.forme === 'surfaces') map.setPaintProperty(id('line'), 'line-width', repere ? 1.5 : 0.8)
    // Un champ écrit à côté de chaque objet, choisi par l'assistant : un nombre en écriture française.
    const ecrit = s.etiquette_par && s.forme !== 'masquee' ? s.etiquette_par : null
    visible('lab', Boolean(ecrit))
    if (ecrit) {
      const chiffre = Boolean(m.nombres[ecrit])
      const texte = ['to-string', ['get', ecrit]], doubles = chiffre ? [] : etiquettesEnDouble(r, k, ecrit)
      const nomme = doubles.length ? ['case', ['in', texte, ['literal', doubles]], ['format', texte, {}, '\n', {}, ['to-string', ['get', 'commune']], { 'font-scale': 0.92 }], ['format', texte, {}]] : texte
      map.setLayoutProperty(id('lab'), 'text-field', chiffre ? ['number-format', ['to-number', ['get', ecrit], 0], { locale: 'fr-FR', 'max-fraction-digits': 1 }] : nomme)
      map.setLayoutProperty(id('lab'), 'symbol-placement', m.ligne && !m.surface ? 'line-center' : 'point')
      map.setLayoutProperty(id('lab'), 'symbol-sort-key', ordreDesNoms(s, m))
      const repetees = chiffre ? [] : etiquettesRepetees(r, k, ecrit)
      map.setFilter(id('lab'), ['all', est, ['has', ecrit], ...(repetees.length ? [['!', ['in', ['to-string', ['get', ecrit]], ['literal', repetees]]]] : []), ...(seul ? [seul] : [])])
    }
  }
  marquerVolumes(map, volumes)
  garderLesPastilles(map, plan)
  // Ordre de dessin : la première couche du plan finit au-dessus, les chaleurs sous les pastilles et les lignes. Les lieux
  // d'un temps de trajet calculé pour la réponse restent au-dessus : des collèges posés d'une seule couleur sur les mêmes
  // points cachaient leurs minutes (banc B21, AH12).
  for (const k of [...plan.ordreDessin].reverse()) {
    map.moveLayer(`${k}~heat`, 'dg-classe')
    map.moveLayer(`${k}~fill`, 'dg-classe')
    map.moveLayer(`${k}~vol`, 'dg-classe')
    map.moveLayer(`${k}~line`, 'dg-temps-point')
    map.moveLayer(`${k}~pt`, 'dg-temps-point')
  }
}

// Les calques où la réponse écrit des noms, et le champ de chacun : les étiquettes d'un champ de texte de ses couches (les
// communes d'une carte en dégradé) et les noms des aires classées. Le fond de carte ne les écrit pas une seconde fois
// (noms-en-double.js).
const calquesDeNoms = (plan) => [
  ...Object.entries(plan.styles).filter(([k, s]) => s.etiquette_par && s.forme !== 'masquee' && !plan.couches[k]?.nombres?.[s.etiquette_par]).map(([k, s]) => ({ calque: `${k}~lab`, champ: s.etiquette_par })),
  { calque: 'dg-aires-rang', champ: 'text' },
]

/**
 * Les repères qui se recouvrent à l'échelle de la carte (moins de 22 pixels)
 * s'écartent en éventail autour de leur centre, reliés par un trait fin à leur
 * vraie position. À refaire à chaque changement d'échelle.
 */
export function eventail(map) {
  const renvois = map.__renvois || []
  if (!map.getSource('dg-renvois')) return
  const groupes = [], out = [], liens = []
  for (const p of renvois) {
    // Les points discrets restent à leur place : un éventail de trente traits couvrirait la carte autant que les numéros.
    if (p.properties.discret && !p.properties.focus) { if (!p.properties.aplat) out.push(p); continue }
    const xy = map.project(p.geometry.coordinates)
    const g = groupes.find((x) => Math.hypot(x.c.x - xy.x, x.c.y - xy.y) < 22)
    if (g) { g.items.push({ p, xy }); g.c = { x: g.items.reduce((a, b) => a + b.xy.x, 0) / g.items.length, y: g.items.reduce((a, b) => a + b.xy.y, 0) / g.items.length } }
    else groupes.push({ c: { x: xy.x, y: xy.y }, items: [{ p, xy }] })
  }
  for (const g of groupes) {
    if (g.items.length === 1) { out.push(g.items[0].p); continue }
    const rayon = 14 + 4 * g.items.length
    g.items.forEach((it, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / g.items.length
      const ll = map.unproject([g.c.x + rayon * Math.cos(a), g.c.y + rayon * Math.sin(a)])
      out.push({ ...it.p, geometry: { type: 'Point', coordinates: [ll.lng, ll.lat] } })
      liens.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [it.p.geometry.coordinates, [ll.lng, ll.lat]] }, properties: {} })
    })
  }
  map.getSource('dg-renvois').setData(collection(out))
  map.getSource('dg-renvois-n').setData(collection(out))
  map.getSource('dg-renvois-liens').setData(collection(liens))
}

/** L'emprise d'une liste d'objets GeoJSON ([[ouest, sud], [est, nord]]), ou null. */
export const emprise = (objets) => empriseDe(objets.filter((f) => f?.geometry?.coordinates))

/**
 * Cadre la carte sur la réponse. Le cadrage choisi par la composition passe
 * d'abord (la zone, ou les objets cités) ; sinon un classement cadre sur ses
 * objets, et la zone étudiée n'entre dans le cadre que si elle n'est pas
 * beaucoup plus grande qu'eux. Sans rien à placer, le territoire (`territoire`).
 */
export function cadrer(map, r, plan, { anime = false, marges = { top: 72, bottom: 48, left: 48, right: 48 }, territoire = [] } = {}) {
  // Une carte inclinée ou tournée le reste : sans elles, Mapbox remettrait la carte à plat. Un objet seul (une rue, une
  // adresse) se montre avec son quartier autour, pas à l'échelle d'un pâté de maisons.
  const options = { padding: marges, maxZoom: 15.5, duration: anime ? 600 : 0, ...cameraVoulue(map) }
  const ajuster = (objets) => { const b = emprise(objets); if (!b) return false; map.fitBounds(b, options); return true }
  // La zone que la personne a demandé de regarder (réglage de la carte) passe avant tout.
  if (r.cadrerSur && ajuster(r.zones.filter((z) => z.properties.id === r.cadrerSur))) return
  const cadrage = r.composition?.cadrage
  // Toute la zone, sauf quand ce que la carte montre n'en occupe qu'une petite part : les accidents de Lyon seuls ne se
  // regardent pas à l'échelle de toute la Métropole (cadrage.js).
  if (cadrage === 'zone' && r.zones.length && ajuster(objetsDuCadre({ zones: r.zones, sujet: r.ov.filter((f) => montre(r, plan, f) && !plan.styles[f.properties.layer].fond) }))) return
  if (cadrage === 'cites') {
    // Les objets cités, ceux qu'une couche garde seuls et ceux qu'elle met en avant, s'ils se voient.
    const cites = r.ov.filter((f) => {
      if (!montre(r, plan, f)) return false
      const s = plan.styles[f.properties.layer], seuls = gardees(r, f.properties.layer, s), cs = miseEnAvant(r, f.properties.layer, s)
      return f.properties.cite === 'oui' || seuls.length > 0 || (cs.length > 0 && remplit(f, cs))
    })
    if (ajuster([...r.pins, ...cites])) return
  }
  const { objets } = sujetDuCadre(r, plan)
  // Une réponse qui ne place rien laisse la carte sur le territoire de l'espace, jamais sur toute la France.
  if (!ajuster(objets.length ? objets : r.ov)) ajuster(territoire)
}

/**
 * Ce que contient le cadre d'une réponse, sans choix de la composition : son sujet (un classement, sinon ce qu'elle
 * montre au premier plan, avec les lieux d'un temps de trajet, un itinéraire en trafic et une rue dessinée en coupe), ses lieux, et la zone étudiée
 * si elle n'est pas beaucoup plus grande que le sujet (cadrage.js). zoneVue dit si la zone y entre.
 */
export function sujetDuCadre(r, plan) {
  const classement = r.ov.filter((f) => ['hotspots', 'route_heat', 'area_rank'].includes(f.properties.layer))
  const vus = r.ov.filter((f) => montre(r, plan, f)), devant = vus.filter((f) => !plan.styles[f.properties.layer].fond)
  // Les lieux d'un temps de trajet au-delà de la durée dite n'entrent dans le cadre que si la réponse ne montre rien
  // d'autre : quand elle a composé son sujet, ils restent autour, en retrait.
  const calcules = r.ov.filter((f) => ['temps_trajet', 'trafic'].includes(f.properties.layer) && !(devant.length && f.properties.hors))
  const contexte = vus.filter((f) => plan.styles[f.properties.layer].fond)
  // Une rue dont la réponse dessine la coupe est posée à l'échelle sur la carte : elle fait partie de son sujet.
  const objets = objetsDuCadre({ zones: r.zones, sujet: classement.length ? classement : [...devant, ...calcules, ...tracesDeLaRue(r)], contexte })
  return { objets: [...objets, ...r.pins], zoneVue: r.zones.some((z) => objets.includes(z)) }
}

/** Emmène la carte vers un renvoi : vers l'objet, ou sur l'ensemble des membres d'un groupe. */
export function allerAuRenvoi(map, r, objet) {
  if (!objet) return
  // Une séquence de rue dont la réponse dessine la coupe : la carte cadre toute la séquence, dessinée à l'échelle.
  const trace = !objet.group && traceDeSequence(r, objet.ref)
  if (trace) { map.fitBounds(empriseDe([{ geometry: { type: 'MultiLineString', coordinates: trace } }]), { padding: 80, maxZoom: 18.5, duration: 650, ...cameraVoulue(map) }); return }
  if (!objet.group) { if (objet.lon != null) map.flyTo({ center: [objet.lon, objet.lat], zoom: Math.max(map.getZoom(), 16.4), duration: 650 }); return }
  const membres = new Set(objet.members || [])
  const b = emprise(r.ov.filter((f) => membres.has(f.properties.ref)))
  if (b) map.fitBounds(b, { padding: 64, maxZoom: 16, duration: 650, ...cameraVoulue(map) })
}

