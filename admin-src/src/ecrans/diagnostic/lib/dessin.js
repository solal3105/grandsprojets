/**
 * Le dessin d'une réponse sur une carte MapLibre (window.maplibregl, chargé
 * par la page de l'administration) : la zone étudiée en violet, les couches
 * calculées par les outils (classements, lieux, lignes, chaleur au km), les
 * couches de données selon le plan de carte.js, et les repères des renvois,
 * écartés en éventail quand ils se recouvrent.
 *
 * `preparer` pose les sources et les calques fixes une fois par style (et de
 * nouveau après un changement de thème) ; `dessiner` les remplit et règle
 * chaque couche ; `cadrer` choisit ce que la carte montre.
 */
import { emprise as empriseDe } from '@/lib/geo.js'
import { GRAVITE, RANG, VIOLET, VOLUME, couleurRenvoi, etiquettesDe, miseEnAvant, retenuDuClassement, rgba } from './carte.js'
import { repere } from './texte.js'

const VIDE = { type: 'FeatureCollection', features: [] }
const collection = (features) => ({ type: 'FeatureCollection', features })
const POLICE = ['Source Sans Pro Bold']
const AMENAGEMENTS = ['match', ['get', 'type'], 'Piste cyclable', '#1a7f37', 'Voie verte', '#2fa84f', 'Bande cyclable', '#6cc04a', 'Chaussée partagée', '#e0b000', 'Zone de rencontre', '#f08c00', 'Voie bus ouverte aux vélos', '#8a6dd1', '#999']
const encres = (sombre) => (sombre ? { texte: '#e5e5e5', halo: '#0a0a0a', trait: '#0a0a0a', rues: '#d4d4d8' } : { texte: '#1c2430', halo: '#ffffff', trait: '#ffffff', rues: '#2b2b44' })

/** Les calques interactifs d'une carte (renvois et objets), pour le clic et le pointeur. */
export const calquesInteractifs = (map) => (map.getStyle()?.layers || []).map((l) => l.id).filter((id) => id === 'dg-renvois' || id === 'dg-classe-point' || /~(pt|line)$/.test(id))

/** Pose les sources et les calques fixes de la carte d'une réponse. */
export function preparer(map, { sombre = false } = {}) {
  const E = encres(sombre)
  map.__sombre = sombre
  for (const s of ['dg-zone', 'dg-ov', 'dg-renvois', 'dg-renvois-liens', 'dg-etiquettes', 'dg-renvois-n']) if (!map.getSource(s)) map.addSource(s, { type: 'geojson', data: VIDE })
  const ajouter = (calque) => { if (!map.getLayer(calque.id)) map.addLayer(calque) }
  const eau = ['in', 'eau', ['coalesce', ['get', 'categorie'], '']]
  const surface = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
  ajouter({ id: 'dg-zone-fond', type: 'fill', source: 'dg-zone', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': VIOLET, 'fill-opacity': 0.06 } })
  ajouter({ id: 'dg-zone-bord', type: 'line', source: 'dg-zone', filter: ['==', '$type', 'Polygon'], paint: { 'line-color': VIOLET, 'line-width': 2 } })
  ajouter({ id: 'dg-zone-bande', type: 'line', source: 'dg-zone', filter: ['==', '$type', 'LineString'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-opacity': 0.08, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 10, ['max', 4, ['*', ['coalesce', ['get', 'meters'], 30], 0.0185]], 20, ['max', 6, ['*', ['coalesce', ['get', 'meters'], 30], 18.94]]] } })
  ajouter({ id: 'dg-zone-trait', type: 'line', source: 'dg-zone', filter: ['==', '$type', 'LineString'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, ['case', ['==', ['get', 'route'], true], 4, 1.5], 17, ['case', ['==', ['get', 'route'], true], 7, 3.5]] } })
  // Le lieu d'origine (un lac, un parc) quand la zone étudiée est ce lieu plus une marge.
  ajouter({ id: 'dg-lieu-fond', type: 'fill', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'place_outline'], surface], paint: { 'fill-color': ['case', eau, '#5b9bd5', '#9a9aa6'], 'fill-opacity': 0.22 } })
  ajouter({ id: 'dg-lieu-bord', type: 'line', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'place_outline'], surface], paint: { 'line-color': ['case', eau, '#3f7fb8', '#7a7a86'], 'line-width': 1 } })
  // Quartiers ou communes classés : du plus foncé (rang 1) au plus clair.
  ajouter({ id: 'dg-aires-fond', type: 'fill', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'area_rank'], paint: { 'fill-color': RANG, 'fill-opacity': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.03, 1, 0.55] } })
  ajouter({ id: 'dg-aires-bord', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'area_rank'], paint: { 'line-color': RANG, 'line-width': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.6, 1, 1.6], 'line-opacity': ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.35, 1, 0.9] } })
  ajouter({ id: 'dg-classe', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'hotspots'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': RANG, 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 16, 9] } })
  ajouter({ id: 'dg-chaleur-km', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'route_heat'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 16, 8], 'line-color': ['interpolate', ['linear'], ['coalesce', ['get', 'per_km'], 0], 0, '#f3e79b', 20, '#f59e0b', 60, '#dc2626', 150, '#5c0011'] } })
  ajouter({ id: 'dg-lignes-tc', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'transit_line'], paint: { 'line-color': ['coalesce', ['get', 'couleur'], ['get', 'color'], '#1d3557'], 'line-width': 3, 'line-opacity': 0.8 } })
  ajouter({ id: 'dg-rues', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'layer'], 'named'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': E.rues, 'line-opacity': 0.4, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.5, 16, 4] } })
  ajouter({ id: 'dg-classe-point', type: 'circle', source: 'dg-ov', filter: ['all', ['==', ['get', 'layer'], 'hotspots'], ['==', ['geometry-type'], 'Point']], paint: { 'circle-radius': 8, 'circle-color': RANG, 'circle-stroke-color': E.trait, 'circle-stroke-width': 2 } })
  const texte = (filtre, layout, paint = {}) => ({ type: 'symbol', source: 'dg-etiquettes', filter: filtre, layout: { 'text-font': POLICE, 'text-size': 12, ...layout }, paint: { 'text-color': E.texte, 'text-halo-color': E.halo, 'text-halo-width': 2, ...paint } })
  ajouter({ id: 'dg-compteurs', ...texte(['all', ['==', ['get', 'layer'], 'compteurs'], ['>', ['to-number', ['get', 'moyenne_journaliere'], 0], 0]], { 'text-field': ['concat', ['number-format', ['to-number', ['get', 'moyenne_journaliere'], 0], { locale: 'fr-FR', 'max-fraction-digits': 0 }], ' / jour'], 'text-anchor': 'top', 'text-offset': [0, 0.8], 'text-padding': 4, 'symbol-sort-key': ['-', 0, ['to-number', ['get', 'moyenne_journaliere'], 0]] }, { 'text-color': sombre ? '#93c5fd' : '#1d3557' }) })
  ajouter({ id: 'dg-classe-rang', ...texte(['==', ['get', 'layer'], 'hotspots_label'], { 'text-field': ['let', 'n', ['to-string', ['get', 'rang']], ['case', ['<=', ['to-number', ['get', 'rang']], 5], ['concat', ['var', 'n'], ' · ', ['get', 'text']], ['var', 'n']]], 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.6, 'text-max-width': 12, 'symbol-sort-key': ['to-number', ['get', 'rang']] }, { 'text-color': '#ffffff', 'text-halo-color': '#7a1023', 'text-halo-width': 3 }) })
  ajouter({ id: 'dg-aires-rang', ...texte(['==', ['get', 'layer'], 'area_rank_label'], { 'text-field': ['concat', ['to-string', ['get', 'rang']], ' · ', ['get', 'text'], ['case', ['!=', ['get', 'valeur'], ''], ['concat', '\n', ['get', 'valeur']], '']], 'text-max-width': 9, 'symbol-sort-key': ['to-number', ['get', 'rang']] }, { 'text-color': sombre ? '#fecdd3' : '#4a0d18' }) })
  ajouter({ id: 'dg-etiquette-ligne', ...texte(['all', ['has', 'etiquette'], ['!=', ['geometry-type'], 'Point']], { 'symbol-placement': 'line-center', 'text-rotation-alignment': 'viewport', 'text-pitch-alignment': 'viewport', 'text-field': ['get', 'etiquette'], 'text-size': 13, 'text-padding': 14 }, { 'text-color': ['case', ['has', 'couleur'], '#ffffff', E.texte], 'text-halo-color': ['coalesce', ['get', 'couleur'], E.halo], 'text-halo-width': ['case', ['has', 'couleur'], 5, 2.5] }) })
  ajouter({ id: 'dg-etiquette-point', ...texte(['all', ['has', 'etiquette'], ['==', ['geometry-type'], 'Point']], { 'text-field': ['get', 'etiquette'], 'text-anchor': 'top', 'text-offset': [0, 0.7], 'text-max-width': 9, 'text-optional': true }) })
  ajouter({ id: 'dg-rues-nom', ...texte(['==', ['get', 'layer'], 'named_label'], { 'text-field': ['get', 'text'], 'text-max-width': 10 }) })
  // Les objets d'un renvoi de groupe (« 6 accidents en 2020 ») cerclés quand on le choisit.
  ajouter({ id: 'dg-groupe-ligne', type: 'line', source: 'dg-ov', filter: ['==', ['get', 'ref'], ''], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': VIOLET, 'line-width': 7, 'line-opacity': 0.45 } })
  ajouter({ id: 'dg-groupe', type: 'circle', source: 'dg-ov', filter: ['==', ['get', 'ref'], ''], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 6, 16, 11], 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': VIOLET, 'circle-stroke-width': 2.5 } })
  ajouter({ id: 'dg-renvois-liens', type: 'line', source: 'dg-renvois-liens', paint: { 'line-color': E.texte, 'line-width': 1.2, 'line-opacity': 0.55 } })
  ajouter({ id: 'dg-renvois', type: 'circle', source: 'dg-renvois', paint: { 'circle-radius': ['case', ['to-boolean', ['get', 'focus']], 13, 10], 'circle-color': ['get', 'color'], 'circle-stroke-color': ['case', ['to-boolean', ['get', 'focus']], VIOLET, '#ffffff'], 'circle-stroke-width': ['case', ['to-boolean', ['get', 'focus']], 3, 2] } })
  ajouter({ id: 'dg-renvois-n', type: 'symbol', source: 'dg-renvois-n', layout: { 'text-field': ['get', 'n'], 'text-size': 11, 'text-allow-overlap': true, 'text-font': POLICE }, paint: { 'text-color': '#ffffff' } })
  map.__donnees = new Set()
  map.__signature = null
  map.__renvois = []
}

/** Retire ce qu'une réponse a posé sur la carte : elle revient à l'accueil. */
export function viderReponse(map) {
  const style = map.getStyle()
  if (!style) return
  for (const l of [...style.layers].reverse()) if (l.id.startsWith('dg-') || l.id.includes('~')) map.removeLayer(l.id)
  for (const s of Object.keys(style.sources)) if (s.startsWith('dg-')) map.removeSource(s)
  map.__donnees = new Set()
  map.__signature = null
  map.__renvois = []
}

/** Agrandit les repères des renvois `refs` (celui qu'on survole, celui qu'on a choisi), sans redessiner le reste. */
export function marquerRenvois(map, refs) {
  if (!map.__renvois?.length) return
  map.__renvois = map.__renvois.map((p) => ({ ...p, properties: { ...p.properties, focus: refs.includes(p.properties.ref) } }))
  eventail(map)
}

/** Retire les calques des couches de données d'une réponse précédente. */
function retirerCouches(map, gardees) {
  for (const k of map.__donnees || []) {
    if (gardees.has(k)) continue
    for (const x of ['heat', 'line', 'pt']) if (map.getLayer(`${k}~${x}`)) map.removeLayer(`${k}~${x}`)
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
  map.getSource('dg-zone').setData(collection(r.zones))
  // Une zone faite de dizaines de communes : leurs limites restent fines et pâles, sinon elles recouvrent les données.
  const anneaux = r.zones.reduce((a, z) => a + (z.geometry?.type === 'MultiPolygon' ? z.geometry.coordinates.length : z.geometry?.type === 'Polygon' ? 1 : 0), 0)
  map.setPaintProperty('dg-zone-bord', 'line-width', anneaux > 4 ? 0.8 : 2)
  map.setPaintProperty('dg-zone-bord', 'line-opacity', anneaux > 4 ? 0.45 : 1)
  map.setPaintProperty('dg-zone-fond', 'fill-opacity', anneaux > 4 ? 0.03 : 0.07)
  // Un tracé que ses lignes détaillées recouvrent (un réseau dessiné ligne par ligne) n'est pas redessiné en violet.
  const couvert = Object.values(r.pres).some((p) => p.couvre_la_zone)
  map.setLayoutProperty('dg-zone-trait', 'visibility', couvert ? 'none' : 'visible')
  map.setLayoutProperty('dg-zone-bande', 'visibility', couvert || r.composition?.cadrage === 'cites' ? 'none' : 'visible')
  const cite = retenu.unitesCitees.length ? ['in', ['get', 'text'], ['literal', retenu.unitesCitees]] : true
  map.setPaintProperty('dg-aires-fond', 'fill-opacity', ['case', cite, ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.03, 1, 0.55], 0.02])
  map.setPaintProperty('dg-aires-bord', 'line-opacity', ['case', cite, ['interpolate', ['linear'], ['coalesce', ['get', 't'], 0], 0, 0.35, 1, 0.9], 0.15])
  map.setPaintProperty('dg-classe', 'line-opacity', ['case', retenu.rangsCites.length ? ['in', ['to-number', ['get', 'rang']], ['literal', retenu.rangsCites]] : ['<=', ['to-number', ['get', 'rang']], 5], 0.85, 0.25])
  // Les objets ne repartent vers la carte que s'ils ont changé (jusqu'à 3 000 par couche de contexte).
  const signature = `${r.id}:${r.versionCarte}:${JSON.stringify(retenu)}`
  if (map.__signature !== signature) {
    map.__signature = signature
    map.getSource('dg-ov').setData(collection(r.ov))
    map.getSource('dg-etiquettes').setData(collection(etiquettesDe(r, plan, retenu)))
  }
  map.__renvois = r.pins.map((p) => ({
    ...p,
    properties: { ...p.properties, color: couleurRenvoi(plan, p.properties.ref), focus: p.properties.ref === focus, n: repere(p.properties.n, plan.classement) },
  }))
  eventail(map)
  const groupe = focus && r.refs.find((x) => x.ref === focus && x.group)
  const membres = ['in', ['get', 'ref'], ['literal', groupe?.members || []]]
  map.setFilter('dg-groupe', ['all', ['==', ['geometry-type'], 'Point'], membres])
  map.setFilter('dg-groupe-ligne', ['all', ['!=', ['geometry-type'], 'Point'], membres])
  dessinerCouches(map, r, plan, E)
}

function dessinerCouches(map, r, plan, E) {
  retirerCouches(map, new Set(Object.keys(plan.couches)))
  const st = plan.styles
  map.setLayoutProperty('dg-compteurs', 'visibility', st.compteurs && st.compteurs.forme !== 'masquee' ? 'visible' : 'none')
  // Des pastilles au premier plan sur un itinéraire : le tracé des remarques s'efface un peu.
  map.setPaintProperty('dg-chaleur-km', 'line-opacity', Object.entries(plan.couches).some(([k, m]) => !m.ligne && !st[k].fond && st[k].forme === 'pastilles') ? 0.4 : 1)
  for (const [k, m] of Object.entries(plan.couches)) {
    const s = st[k], c = plan.couleur(k), id = (x) => `${k}~${x}`, est = ['==', ['get', 'layer'], k]
    if (!map.getLayer(id('pt'))) {
      map.addLayer({ id: id('heat'), type: 'heatmap', source: 'dg-ov', filter: ['all', est, ['==', ['geometry-type'], 'Point']], paint: { 'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, rgba(c, 0), 0.2, rgba(c, 0.12), 0.5, rgba(c, 0.5), 0.8, rgba(c, 0.8), 1, c] } }, 'dg-classe')
      map.addLayer({ id: id('line'), type: 'line', source: 'dg-ov', filter: ['all', est, ['!=', ['geometry-type'], 'Point']], layout: { 'line-cap': 'round' } }, 'dg-classe-point')
      map.addLayer({ id: id('pt'), type: 'circle', source: 'dg-ov', filter: ['all', est, ['==', ['geometry-type'], 'Point']] }, 'dg-classe-point')
      map.__donnees.add(k)
    }
    map.setPaintProperty(id('heat'), 'heatmap-color', ['interpolate', ['linear'], ['heatmap-density'], 0, rgba(c, 0), 0.2, rgba(c, 0.12), 0.5, rgba(c, 0.5), 0.8, rgba(c, 0.8), 1, c])
    const cs = miseEnAvant(r, k, s)
    const voulu = cs.length && ['all', ...cs.map((x) => ['in', ['to-string', ['get', x.champ]], ['literal', x.valeurs.map(String)]])]
    // En fond, seul ce qui est mis en avant reste ; au premier plan, le reste pâlit.
    const seul = s.fond && voulu, H = !s.fond && voulu
    const selon = (oui, non, sinon) => (H ? ['case', H, oui, non] : sinon)
    const visible = (x, oui) => map.setLayoutProperty(id(x), 'visibility', oui ? 'visible' : 'none')
    visible('heat', s.forme === 'chaleur')
    // Chaleur lisible quel que soit le nombre de points : l'intensité baisse quand ils sont nombreux.
    const intensite = Math.min(1, 15 / Math.sqrt(m.n + 1))
    map.setPaintProperty(id('heat'), 'heatmap-intensity', ['interpolate', ['linear'], ['zoom'], 11, intensite * 0.6, 16, intensite * 1.4])
    map.setPaintProperty(id('heat'), 'heatmap-radius', ['interpolate', ['linear'], ['zoom'], 11, 8, 14, 16, 17, 26])
    map.setPaintProperty(id('heat'), 'heatmap-opacity', 0.7)
    visible('line', m.ligne && s.forme !== 'masquee')
    visible('pt', s.forme === 'pastilles' || (s.forme === 'chaleur' && H))
    map.setFilter(id('pt'), ['all', est, ['==', ['geometry-type'], 'Point'], ...(s.forme === 'chaleur' && H ? [H] : []), ...(seul ? [seul] : [])])
    map.setFilter(id('line'), ['all', est, ['!=', ['geometry-type'], 'Point'], ...(seul ? [seul] : [])])
    map.setFilter(id('heat'), ['all', est, ['==', ['geometry-type'], 'Point'], ...(seul ? [seul] : [])])
    const ech = s.couleur_par && m.champs[s.couleur_par] ? plan.echelle(k) : null
    const parValeur = ech && ['match', ['to-string', ['get', s.couleur_par]], ...ech.flatMap(([v, x]) => [String(v), x]), '#9a9aa6']
    const couleurPoint = parValeur || (k.replace(/__ctx$/, '') === 'accidents' && !s.fond ? ['match', ['get', 'gravite'], 'Tué', GRAVITE['Tué'], 'Blessé hospitalisé', GRAVITE['Blessé hospitalisé'], GRAVITE['Blessé léger']] : c)
    map.setPaintProperty(id('pt'), 'circle-color', couleurPoint)
    const zoom = (a, b) => ['interpolate', ['linear'], ['zoom'], 12, a, 17, b]
    const peu = !s.fond && m.n < 60
    // Des comptages (passages par jour) : la taille du cercle dit le volume.
    const objets = r.ov.filter((f) => f.properties.layer === k)
    const champVolume = VOLUME.find((v) => objets.some((f) => Number(f.properties[v]) > 0))
    const vmax = champVolume ? Math.max(...objets.map((f) => Number(f.properties[champVolume]) || 0)) : 0
    const volume = champVolume ? ['sqrt', ['/', ['max', 0, ['to-number', ['coalesce', ['get', champVolume], 0], 0]], vmax || 1]] : 0
    const selonVolume = (x) => ['+', 2, ['*', x, volume]]
    map.setPaintProperty(id('pt'), 'circle-radius', vmax > 0 && !s.fond
      ? ['interpolate', ['linear'], ['zoom'], 9, selonVolume(5), 12, selonVolume(10), 17, selonVolume(20)]
      : zoom(selon(6, 2, s.fond ? 2 : peu ? 6 : 4), selon(10, 4, s.fond ? 3.5 : peu ? 10 : 7)))
    // Position approchée (seule la rue ou la commune de l'adresse est connue) : un cercle vide, pour ne pas la prendre pour un lieu exact.
    const approchee = ['all', ['has', 'precision_localisation'], ['!=', ['get', 'precision_localisation'], 'adresse']]
    map.setPaintProperty(id('pt'), 'circle-opacity', ['case', approchee, 0, selon(0.95, 0.2, s.fond ? 0.35 : 0.9)])
    map.setPaintProperty(id('pt'), 'circle-stroke-color', ['case', approchee, couleurPoint, E.trait])
    map.setPaintProperty(id('pt'), 'circle-stroke-width', H ? ['case', approchee, 2, H, 1.5, 0] : s.fond ? ['case', approchee, 2, 0] : zoom(['case', approchee, 2, 0], ['case', approchee, 2, 1]))
    map.setPaintProperty(id('line'), 'line-color', parValeur || ['coalesce', ['get', 'couleur'], k === 'amenagements' && !s.fond ? AMENAGEMENTS : c])
    map.setPaintProperty(id('line'), 'line-width', vmax > 0 && m.ligne && !s.fond ? zoom(['+', 1, ['*', 6, volume]], ['+', 2, ['*', 12, volume]]) : r.pres[k]?.toujours && !s.fond ? zoom(4.5, 8) : zoom(selon(3, 1, 1.5), selon(7, 2.5, 4.5)))
    map.setPaintProperty(id('line'), 'line-opacity', selon(0.95, 0.18, s.fond ? 0.3 : 0.8))
  }
  // Ordre de dessin : la première couche du plan finit au-dessus, les chaleurs sous les pastilles et les lignes.
  for (const k of [...plan.ordre].reverse()) {
    map.moveLayer(`${k}~heat`, 'dg-classe')
    map.moveLayer(`${k}~line`, 'dg-classe-point')
    map.moveLayer(`${k}~pt`, 'dg-classe-point')
  }
}

/**
 * Les repères qui se recouvrent à l'échelle de la carte (moins de 22 pixels)
 * s'écartent en éventail autour de leur centre, reliés par un trait fin à leur
 * vraie position. À refaire à chaque changement d'échelle.
 */
export function eventail(map) {
  const renvois = map.__renvois || []
  if (!map.getSource('dg-renvois')) return
  const groupes = []
  for (const p of renvois) {
    const xy = map.project(p.geometry.coordinates)
    const g = groupes.find((x) => Math.hypot(x.c.x - xy.x, x.c.y - xy.y) < 22)
    if (g) { g.items.push({ p, xy }); g.c = { x: g.items.reduce((a, b) => a + b.xy.x, 0) / g.items.length, y: g.items.reduce((a, b) => a + b.xy.y, 0) / g.items.length } }
    else groupes.push({ c: { x: xy.x, y: xy.y }, items: [{ p, xy }] })
  }
  const out = [], liens = []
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
 * beaucoup plus grande qu'eux.
 */
export function cadrer(map, r, plan, { anime = false, marges = { top: 72, bottom: 48, left: 48, right: 48 } } = {}) {
  const options = { padding: marges, maxZoom: 16.8, duration: anime ? 600 : 0 }
  const ajuster = (objets, max) => { const b = emprise(objets); if (!b) return false; map.fitBounds(b, { ...options, ...(max ? { maxZoom: max } : {}) }); return true }
  const cadrage = r.composition?.cadrage
  if (cadrage === 'zone' && r.zones.length && ajuster(r.zones)) return
  if (cadrage === 'cites') {
    const cites = r.ov.filter((f) => {
      const s = plan.styles[f.properties.layer]
      if (!s || s.forme === 'masquee') return false
      const cs = miseEnAvant(r, f.properties.layer, s)
      return f.properties.cite === 'oui' || (cs.length && cs.every((c) => c.valeurs.map(String).includes(String(f.properties[c.champ]))))
    })
    if (ajuster([...r.pins, ...cites], 16)) return
  }
  const classement = cadrage === 'zone' ? [] : r.ov.filter((f) => ['hotspots', 'route_heat', 'area_rank'].includes(f.properties.layer))
  // Quelques objets au premier plan (un projet, un tracé) entrent dans le cadre même s'ils débordent de la zone.
  const devant = r.ov.filter((f) => { const s = plan.styles[f.properties.layer]; return s && s.forme !== 'masquee' && !s.fond })
  const aire = (b) => (b ? Math.max(1e-9, (b[1][0] - b[0][0]) * (b[1][1] - b[0][1])) : 0)
  const zoneProche = classement.length && r.zones.length && aire(emprise(r.zones)) <= 4 * aire(emprise(classement))
  const objets = classement.length ? [...classement, ...r.pins, ...(zoneProche ? r.zones : [])] : [...r.zones, ...r.pins, ...(devant.length && devant.length < 30 ? devant : [])]
  ajuster(objets.length ? objets : r.ov)
}

/** Emmène la carte vers un renvoi : vers l'objet, ou sur l'ensemble des membres d'un groupe. */
export function allerAuRenvoi(map, r, objet) {
  if (!objet) return
  if (!objet.group) { if (objet.lon != null) map.flyTo({ center: [objet.lon, objet.lat], zoom: Math.max(map.getZoom(), 16.4), duration: 650 }); return }
  const membres = new Set(objet.members || [])
  const b = emprise(r.ov.filter((f) => membres.has(f.properties.ref)))
  if (b) map.fitBounds(b, { padding: 64, maxZoom: 16, duration: 650 })
}

